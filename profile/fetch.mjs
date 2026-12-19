import fs from 'node:fs/promises';
const c = JSON.parse(await fs.readFile('profile/config.json'));
const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('No GITHUB_TOKEN: skipping fetch.'); process.exit(0); }
const q = `query($u:String!){user(login:$u){followers{totalCount} pullRequests{totalCount} issues{totalCount}
 contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
 repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:10){edges{size node{name}}}}}}}}`;
const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `bearer ${token}` }, body: JSON.stringify({ query: q, variables: { u: c.username } }) });
const j = await res.json();
if (!res.ok || j.errors) { console.error(j.errors ?? j); process.exit(1); }
const u = j.data.user, langs = {};
for (const r of u.repositories.nodes) for (const e of r.languages.edges) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
const data = {
  commits: u.contributionsCollection.totalCommitContributions, prs: u.pullRequests.totalCount, issues: u.issues.totalCount,
  stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0), repos: u.repositories.totalCount, followers: u.followers.totalCount,
  total: u.contributionsCollection.contributionCalendar.totalContributions,
  days: u.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays.map(d => [d.date, d.contributionCount])), langs };
await fs.mkdir('profile/data', { recursive: true });
await fs.writeFile('profile/data/github.json', JSON.stringify(data));
console.log('Saved GitHub data.');
