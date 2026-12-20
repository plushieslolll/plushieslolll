# Plush Linux toolkit

[Search all 30 tools and preview commands](https://plushieslolll.github.io/linux-script-doctor/tools.html) or pick a tool by task below. Each repository includes a standalone Python script, a usage example and command-line tests. No third-party packages are required.

## Where to start

| Symptom | First check |
| --- | --- |
| A disk looks full even though space is free | Pipe `df -Pi` into **df-pressure** to check inode usage. |
| A process disappeared under memory pressure | Pipe `journalctl -k` into **oom-victims** to look for kernel kill reports. |
| Boot feels slow | Pipe `systemd-analyze blame` into **systemd-blame-sort**. Units can start in parallel. |

Download the chosen repository and open its folder in a terminal. For example, in the df-pressure folder run

```sh
python3 test_cli.py
df -Pi | python3 df-pressure.py 90
```

The second command lists mounts at or above 90% inode usage. It prints nothing if no numeric row reaches that threshold.

## Disk space and mounts

| Tool | Task |
| --- | --- |
| [df-pressure](https://github.com/plushieslolll/df-pressure) | Find full Linux filesystems and inode exhaustion in df output. |
| [du-top-paths](https://github.com/plushieslolll/du-top-paths) | Rank disk usage by KiB from Linux du output. |
| [mount-list](https://github.com/plushieslolll/mount-list) | Decode Linux mount paths and list read-only filesystems. |
| [linux-fstab-escape](https://github.com/plushieslolll/linux-fstab-escape) | Escape spaces and tabs in a Linux fstab mount path. |
| [systemd-path-unit](https://github.com/plushieslolll/systemd-path-unit) | Convert absolute Linux mount paths to escaped systemd mount unit names. |
| [linux-file-magic](https://github.com/plushieslolll/linux-file-magic) | Identify common Linux compressed files by header without unpacking them. |

## Memory and swap

| Tool | Task |
| --- | --- |
| [linux-meminfo](https://github.com/plushieslolll/linux-meminfo) | Calculate available RAM and swap usage from Linux /proc/meminfo. |
| [oom-victims](https://github.com/plushieslolll/oom-victims) | List processes killed by the Linux OOM killer and their anonymous RSS. |
| [linux-psi](https://github.com/plushieslolll/linux-psi) | Summarize Linux pressure stall information by time window. |
| [linux-swap-priority](https://github.com/plushieslolll/linux-swap-priority) | Rank Linux swap devices by utilization and show activation priorities. |
| [linux-page-size](https://github.com/plushieslolll/linux-page-size) | Convert memory page counts to bytes and MiB for Linux diagnostics. |
| [linux-kib-convert](https://github.com/plushieslolll/linux-kib-convert) | Convert decimal disk capacity to binary Linux storage units. |

## CPU and processes

| Tool | Task |
| --- | --- |
| [linux-load-average](https://github.com/plushieslolll/linux-load-average) | Normalize Linux load averages by available CPU count. |
| [linux-pid-status](https://github.com/plushieslolll/linux-pid-status) | Summarize process identity and memory from Linux proc status. |
| [proc-io-delta](https://github.com/plushieslolll/proc-io-delta) | Measure Linux process disk read and write counters between two snapshots. |
| [cgroup-cpu-quota](https://github.com/plushieslolll/cgroup-cpu-quota) | Calculate CPU cores allowed by a Linux cgroup v2 cpu.max quota. |
| [cpu-list-mask](https://github.com/plushieslolll/cpu-list-mask) | Convert Linux CPU ranges into hexadecimal taskset affinity masks. |
| [linux-clock-ticks](https://github.com/plushieslolll/linux-clock-ticks) | Convert Linux process CPU ticks into elapsed CPU time. |

## Boot and logs

| Tool | Task |
| --- | --- |
| [systemd-blame-sort](https://github.com/plushieslolll/systemd-blame-sort) | Filter slow systemd units by startup time in milliseconds. |
| [journal-count](https://github.com/plushieslolll/journal-count) | Rank noisy systemd services from journalctl JSON logs. |
| [apt-history-summary](https://github.com/plushieslolll/apt-history-summary) | Summarize Debian and Ubuntu package changes from APT history logs. |
| [linux-ansi-clean](https://github.com/plushieslolll/linux-ansi-clean) | Strip terminal colors and CSI formatting from Linux log text. |
| [linux-epoch](https://github.com/plushieslolll/linux-epoch) | Convert Unix timestamps in seconds or milliseconds to UTC and back. |
| [linux-uptime-format](https://github.com/plushieslolll/linux-uptime-format) | Format /proc/uptime seconds into days hours minutes and seconds. |

## System and shell

| Tool | Task |
| --- | --- |
| [chmod-explain](https://github.com/plushieslolll/chmod-explain) | Decode Linux octal permissions including setuid setgid and sticky bits. |
| [umask-preview](https://github.com/plushieslolll/umask-preview) | Preview Linux file and directory permissions from a umask. |
| [linux-path-audit](https://github.com/plushieslolll/linux-path-audit) | Identify repeated directories and implicit current directory entries in PATH. |
| [linux-battery-health](https://github.com/plushieslolll/linux-battery-health) | Estimate Linux battery capacity retention from power_supply counters. |
| [thermal-zones](https://github.com/plushieslolll/thermal-zones) | Convert Linux thermal zone readings from millidegrees to Celsius and Fahrenheit. |
| [linux-distro-id](https://github.com/plushieslolll/linux-distro-id) | Print Linux distribution name and version from os-release. |

