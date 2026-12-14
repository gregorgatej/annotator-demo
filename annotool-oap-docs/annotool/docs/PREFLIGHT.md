# Operational preflight (human, once)

The executor runs with high autonomy, so the safety boundary is the machine, not the prompt. Complete this checklist before the first work order. Setup recipes per platform are in the OAP manual, Part II.

```text
[ ] Executor runs in a disposable VM / dedicated WSL2 distro / sandbox, not your normal account
[ ] Dedicated `agent` user; passwordless sudo exists only inside the guest
[ ] Repository cloned inside the guest (not under /mnt/c, not a writable host mount)
[ ] Host home directory not mounted writable
[ ] No host or production SSH keys, cloud/kube/Docker credentials, browser profiles, password stores or production .env inside the guest
[ ] Executor config is guest-local (CODEX_HOME / CLAUDE_CONFIG_DIR inside the guest)
[ ] GitHub access for the guest is a narrow token or deploy key: push to branches and open PRs on THIS repo only
[ ] `main` is protected on GitHub: PR required, executor cannot merge, CI must pass
[ ] Snapshot / export of the guest taken before the first run
[ ] Git working tree clean at start
[ ] Test image set prepared: 3-5 synthetic images (small, 4000x3000, and one large ~50 MP) placed in `fixtures/` by the executor (generated, no real data)
[ ] Recovery tested once (destroy guest, rebuild from repo + README)
```

Launch examples inside the guest (choose one executor):

```bash
cd ~/work/annotool
codex --yolo                         # Codex CLI, high autonomy inside the VM
claude --dangerously-skip-permissions   # Claude Code CLI, same idea
```

Then paste the content of one work order file as the task. One work order per executor context; reset or compact between work orders.
