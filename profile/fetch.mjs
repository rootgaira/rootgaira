import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('GITHUB_TOKEN is not set; skipping GitHub data fetch.'); process.exit(0); }
const cfg = JSON.parse(await readFile(resolve(here, 'config.json'), 'utf8'));
const query = `query Profile($login:String!, $from:DateTime!, $to:DateTime!) {
 user(login:$login) {
  name login url avatarUrl followers { totalCount }
  contributionsCollection(from:$from,to:$to) {
   totalCommitContributions restrictedContributionsCount
   contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
  }
  repositories(first:100, ownerAffiliations:OWNER, privacy:PUBLIC, orderBy:{field:UPDATED_AT,direction:DESC}) {
   totalCount nodes { name url description stargazerCount forkCount primaryLanguage { name color }
    languages(first:10, orderBy:{field:SIZE,direction:DESC}) { edges { size node { name color } } }
    defaultBranchRef { target { ... on Commit { history(first:8) { nodes { oid messageHeadline committedDate } } } } }
   }
  }
  pullRequests(first:1, states:MERGED) { totalCount }
  issues(first:1, states:CLOSED) { totalCount }
 }
}`;
const res = await fetch('https://api.github.com/graphql', { method:'POST', headers:{'Authorization':`Bearer ${token}`,'Content-Type':'application/json'}, body:JSON.stringify({query,variables:{login:cfg.username,from:new Date(Date.now()-365*24*60*60*1000).toISOString(),to:new Date().toISOString()}}) });
if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
const json = await res.json();
if (json.errors?.length) throw new Error(json.errors.map(e=>e.message).join('; '));
const u = json.data.user;
if (!u) throw new Error(`GitHub user not found: ${cfg.username}`);
const repos = u.repositories.nodes;
const languageSizes = {};
for (const repo of repos) for (const e of repo.languages.edges) languageSizes[e.node.name]=(languageSizes[e.node.name]||0)+e.size;
const contributions = u.contributionsCollection.contributionCalendar;
const days = contributions.weeks.flatMap(w=>w.contributionDays);
let longest=0,current=0,bestStart=null,bestEnd=null,run=0,runStart=null;
for (const d of days) { if(d.contributionCount>0){ if(!run)runStart=d.date; run++; if(run>longest){longest=run;bestStart=runStart;bestEnd=d.date;} } else run=0; }
for(let i=days.length-1;i>=0&&days[i].contributionCount>0;i--) current++;
const data={ fetchedAt:new Date().toISOString(), sample:false, profile:{name:u.name||cfg.name,login:u.login,url:u.url,followers:u.followers.totalCount},
 stats:{commits:u.contributionsCollection.totalCommitContributions,pullRequests:u.pullRequests.totalCount,issues:u.issues.totalCount,stars:repos.reduce((s,r)=>s+r.stargazerCount,0),repos:u.repositories.totalCount},
 languages:Object.entries(languageSizes).map(([name,bytes])=>({name,bytes})).sort((a,b)=>b.bytes-a.bytes),
 calendar:{total:contributions.totalContributions,days,currentStreak:current,longestStreak:longest,longestStart:bestStart,longestEnd:bestEnd},
 repos:repos.map(r=>({name:r.name,url:r.url,description:r.description,stars:r.stargazerCount,language:r.primaryLanguage?.name||'Other',commits:r.defaultBranchRef?.target?.history?.nodes||[]})) };
const out=resolve(here,'data/github.json'); await mkdir(dirname(out),{recursive:true}); await writeFile(out,JSON.stringify(data,null,2)+'\n'); console.log(`Saved public GitHub data for @${u.login} to profile/data/github.json`);
