//! Usage reports from official CLIs. The host pins the executable, arguments,
//! and environment by plugin id; plugins supply nothing.

use std::path::{Path, PathBuf};
use std::time::Duration;

use serde::Serialize;

use crate::window_starter::{RunStatus, find_executable_on_path, run_raw};

const TIMEOUT: Duration = Duration::from_secs(60);

#[derive(Debug, PartialEq, Eq)]
struct UsageCommand {
    executable: &'static str,
    args: Vec<String>,
    envs: Vec<(String, String)>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum UsageStatus {
    Ok,
    Failed,
    Timeout,
    Missing,
}

/// Returned to the plugin. Never log `stdout` or `stderr`.
#[derive(Debug, Serialize)]
pub struct CliUsage {
    pub status: UsageStatus,
    pub stdout: String,
    pub stderr: String,
    #[serde(skip)]
    pub duration_ms: u64,
}

fn usage_command(plugin_id: &str, data_dir: &Path) -> Option<UsageCommand> {
    match plugin_id {
        "antigravity" => Some(UsageCommand {
            executable: "agy",
            // Without --log-file every run adds a file to agy's own log folder.
            args: vec![
                "--log-file".to_string(),
                data_dir
                    .join("agy-usage.log")
                    .to_string_lossy()
                    .into_owned(),
                "usage".to_string(),
                "--json".to_string(),
            ],
            envs: vec![(
                "AGY_CLI_DISABLE_AUTO_UPDATE".to_string(),
                "true".to_string(),
            )],
        }),
        _ => None,
    }
}

fn run_with(
    command: &UsageCommand,
    executable: Option<PathBuf>,
    data_dir: &Path,
    timeout: Duration,
) -> CliUsage {
    let Some(executable) = executable else {
        return CliUsage {
            status: UsageStatus::Missing,
            stdout: String::new(),
            stderr: String::new(),
            duration_ms: 0,
        };
    };
    let run = run_raw(
        &executable.to_string_lossy(),
        &command.args,
        &command.envs,
        Some(data_dir),
        timeout,
    );
    CliUsage {
        status: match run.status {
            RunStatus::Success => UsageStatus::Ok,
            RunStatus::Timeout => UsageStatus::Timeout,
            _ => UsageStatus::Failed,
        },
        stdout: String::from_utf8_lossy(&run.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&run.stderr).into_owned(),
        duration_ms: run.duration_ms,
    }
}

/// `None` when the plugin has no pinned usage command.
pub fn read_usage(plugin_id: &str, data_dir: &Path) -> Option<CliUsage> {
    let command = usage_command(plugin_id, data_dir)?;
    let executable = find_executable_on_path(command.executable);
    Some(run_with(&command, executable, data_dir, TIMEOUT))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn shell(script: &str) -> UsageCommand {
        UsageCommand {
            executable: "sh",
            args: vec!["-c".to_string(), script.to_string()],
            envs: vec![("USAGE_TEST".to_string(), "pinned".to_string())],
        }
    }

    fn run_shell(script: &str, timeout: Duration) -> CliUsage {
        run_with(
            &shell(script),
            Some(PathBuf::from("/bin/sh")),
            &std::env::temp_dir(),
            timeout,
        )
    }

    #[test]
    fn antigravity_command_is_pinned() {
        let command = usage_command("antigravity", Path::new("/data/antigravity")).expect("pinned");
        assert_eq!(command.executable, "agy");
        assert_eq!(
            command.args,
            vec![
                "--log-file",
                "/data/antigravity/agy-usage.log",
                "usage",
                "--json"
            ]
        );
        assert_eq!(
            command.envs,
            vec![(
                "AGY_CLI_DISABLE_AUTO_UPDATE".to_string(),
                "true".to_string()
            )]
        );
    }

    #[test]
    fn other_plugins_have_no_command() {
        for plugin_id in ["claude", "codex", "grok", "antigravity@x", ""] {
            assert!(read_usage(plugin_id, Path::new("/data")).is_none());
        }
    }

    #[test]
    fn missing_executable_is_reported_without_running() {
        let usage = run_with(&shell("exit 0"), None, Path::new("/data"), TIMEOUT);
        assert_eq!(usage.status, UsageStatus::Missing);
        assert_eq!(usage.duration_ms, 0);
    }

    #[test]
    fn output_streams_stay_separate_and_unredacted() {
        let usage = run_shell(
            r#"printf '{"name":"%s"}' "$USAGE_TEST"; echo note >&2"#,
            Duration::from_secs(5),
        );
        assert_eq!(usage.status, UsageStatus::Ok);
        assert_eq!(usage.stdout, r#"{"name":"pinned"}"#);
        assert_eq!(usage.stderr.trim(), "note");
    }

    #[test]
    fn failure_keeps_stderr() {
        let usage = run_shell("echo 'Please sign in' >&2; exit 1", Duration::from_secs(5));
        assert_eq!(usage.status, UsageStatus::Failed);
        assert!(usage.stderr.contains("sign in"));
    }

    #[test]
    fn slow_command_times_out() {
        let usage = run_shell("sleep 5", Duration::from_millis(100));
        assert_eq!(usage.status, UsageStatus::Timeout);
        assert!(usage.duration_ms < 3000);
    }
}
