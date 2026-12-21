import fs from 'node:fs/promises';
const c = JSON.parse(await fs.readFile('profile/config.json'));
const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('No GITHUB_TOKEN: skipping fetch.'); process.exit(0); }
const q = `query($u:String!){user(login:$u){createdAt avatarUrl followers{totalCount} pullRequests{totalCount} issues{totalCount}
 contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
 repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:10){edges{size node{name}}}}}}}`;
const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `bearer ${token}` }, body: JSON.stringify({ query: q, variables: { u: c.username } }) });
const j = await res.json();
if (!res.ok || j.errors) { console.error(j.errors ?? j); process.exit(1); }
const u = j.data.user, langs = {};
for (const r of u.repositories.nodes) for (const e of r.languages.edges) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
const cal = u.contributionsCollection.contributionCalendar;
const data = {
  commits: u.contributionsCollection.totalCommitContributions, prs: u.pullRequests.totalCount, issues: u.issues.totalCount,
  stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0), repos: u.repositories.totalCount, followers: u.followers.totalCount,
  years: Math.max(0, new Date().getUTCFullYear() - new Date(u.createdAt).getUTCFullYear()),
  total: cal.totalContributions, days: cal.weeks.flatMap(w => w.contributionDays.map(x => [x.date, x.contributionCount])), langs };
await fs.mkdir('profile/data', { recursive: true });
await fs.writeFile('profile/data/github.json', JSON.stringify(data));
try { const r = await fetch(u.avatarUrl + (u.avatarUrl.includes('?') ? '&' : '?') + 's=400'); if (r.ok) await fs.writeFile('profile/data/avatar.jpg', Buffer.from(await r.arrayBuffer())); } catch (e) { console.log('Avatar download skipped.'); }
console.log('Saved GitHub data.');
