// Picks a line icon (24x24 path) from a title, so cards need no manual setup.
const ICONS: [RegExp, string][] = [
  [/github|pull request|fork|review/i, 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v12M13 6h3a2 2 0 0 1 2 2v7'],
  [/\bgit\b|branch|merg|rebas|commit|version/i, 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9'],
  [/secur|auth|secret|rbac|tls|certif|firewall|ssh/i, 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  [/network|dns|ip\b|tcp|http|ingress|service|gateway|cni|rout|osi/i, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
  [/stor|volume|database|etcd|backup/i, 'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0'],
  [/log|monitor|observ|metric|troubleshoot|debug/i, 'M3 12h4l3-8 4 16 3-8h4'],
  [/schedul|taint|affinity|lifecycle|rollout|deploy|delivery|ci\/cd|automat/i, 'M20 11a8 8 0 0 0-15-3M4 4v4h4M4 13a8 8 0 0 0 15 3M20 20v-4h-4'],
  [/config|setting|setup|infra|environment/i, 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M16 4v4M10 10v4M18 16v4'],
  [/pod|replica|container|docker|cluster|kubernetes|architecture/i, 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9'],
  [/culture|team|who|why/i, 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4a4 4 0 0 1 0 7M22 21v-2a5 5 0 0 0-3-4.5'],
];
export const topicIcon = (title: string) =>
  ICONS.find(([re]) => re.test(title))?.[1] ?? 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 21V5';
export const HUES = [18, 210, 150, 265, 340, 42, 185, 100, 300, 0, 230, 65];
