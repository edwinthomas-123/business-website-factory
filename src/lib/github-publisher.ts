import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { GITHUB_OWNER } from '@/registry/presets';

export interface PublishRecord {
  repoName: string;
  url: string;
  visibility: 'public';
  status: 'published' | 'pending';
  branch: string;
  commit?: string;
  updatedAt: string;
  note?: string;
}

export function getGitHubToken(): string {
  if (process.env.GITHUB_TOKEN?.trim()) return process.env.GITHUB_TOKEN.trim();
  const filled = execSync('git credential fill', {
    input: 'protocol=https\nhost=github.com\n\n',
    encoding: 'utf8',
  });
  const line = filled.split(/\r?\n/).find((l) => l.startsWith('password='));
  if (!line) {
    throw new Error('No GitHub token found in GITHUB_TOKEN or git credential manager');
  }
  return line.slice('password='.length).trim();
}

export function scanForSecrets(dir: string): string[] {
  const issues: string[] = [];
  const forbiddenNames = new Set(['.env', '.env.local', '.env.production.local', 'id_rsa']);
  function walk(d: string) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        if (forbiddenNames.has(entry.name)) {
          issues.push(`Forbidden secret file: ${full}`);
        } else if (
          entry.name.endsWith('.ts') ||
          entry.name.endsWith('.tsx') ||
          entry.name.endsWith('.json')
        ) {
          const content = fs.readFileSync(full, 'utf8');
          if (/ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}/.test(content)) {
            issues.push(`Potential secret pattern in: ${full}`);
          }
        }
      }
    }
  }
  walk(dir);
  return issues;
}

async function ensurePublicRepo(
  repoName: string,
  description: string,
  token: string
): Promise<{ ok: boolean; url: string; rateLimited?: boolean; error?: string }> {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'BusinessWebsiteFactory/1.0',
  };

  const checkRes = await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${repoName}`, {
    headers,
  });
  if (checkRes.ok) {
    const existing = (await checkRes.json()) as { html_url: string; private: boolean };
    if (existing.private) {
      await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${repoName}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ private: false }),
      });
    }
    return { ok: true, url: existing.html_url };
  }

  const createRes = await fetch('https://api.github.com/user/repos', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: repoName,
      description: description.slice(0, 200),
      private: false,
      auto_init: false,
    }),
  });

  if (createRes.status === 403 || createRes.status === 429) {
    const txt = await createRes.text();
    return {
      ok: false,
      url: `https://github.com/${GITHUB_OWNER}/${repoName}`,
      rateLimited: true,
      error: txt,
    };
  }
  if (!createRes.ok) {
    const txt = await createRes.text();
    return {
      ok: false,
      url: `https://github.com/${GITHUB_OWNER}/${repoName}`,
      error: txt,
    };
  }

  const created = (await createRes.json()) as { html_url: string };
  return { ok: true, url: created.html_url };
}

export async function publishRepoDirectory(
  repoDir: string,
  repoName: string,
  description: string,
  token: string
): Promise<PublishRecord> {
  const secrets = scanForSecrets(repoDir);
  if (secrets.length > 0) {
    throw new Error(`Security scan blocked push for ${repoName}: ${secrets.join('; ')}`);
  }

  const repoRes = await ensurePublicRepo(repoName, description, token);
  if (!repoRes.ok) {
    return {
      repoName,
      url: repoRes.url,
      visibility: 'public',
      status: 'pending',
      branch: 'main',
      updatedAt: new Date().toISOString(),
      note: repoRes.rateLimited ? 'GitHub API secondary rate limit reached' : repoRes.error,
    };
  }

  if (!fs.existsSync(path.join(repoDir, '.git'))) {
    execSync('git init -b main', { cwd: repoDir, stdio: 'pipe' });
  }
  execSync('git add -A', { cwd: repoDir, stdio: 'pipe' });
  const status = execSync('git status --porcelain', { cwd: repoDir, encoding: 'utf8' }).trim();
  if (status) {
    execSync(`git commit -m "chore: publish ${repoName} standalone website"`, {
      cwd: repoDir,
      stdio: 'pipe',
    });
  }

  const remoteUrl = `https://github.com/${GITHUB_OWNER}/${repoName}.git`;
  try {
    execSync('git remote remove origin', { cwd: repoDir, stdio: 'pipe' });
  } catch {
    // ignore
  }
  execSync(`git remote add origin "${remoteUrl}"`, { cwd: repoDir, stdio: 'pipe' });
  execSync('git push -u origin main --force', { cwd: repoDir, stdio: 'pipe' });

  const commit = execSync('git rev-parse --short HEAD', { cwd: repoDir, encoding: 'utf8' }).trim();
  return {
    repoName,
    url: repoRes.url,
    visibility: 'public',
    status: 'published',
    branch: 'main',
    commit,
    updatedAt: new Date().toISOString(),
  };
}
