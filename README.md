# TripNest: an example booking site

A small office-offsite booking site (Next.js) used to show how to add
[ClearDP](https://cleardp.in) consent management under India's DPDP Act.

The first commit is the app **without** ClearDP. Every commit after it is one
ClearDP feature, tagged `[ClearDP]` in its message and `cleardp/NN-…` as a git
tag, so `git log --oneline` reads as the integration guide.

```sh
cp .env.example .env.local   # add your ClearDP keys
npm install
npm run dev   # http://localhost:3000
```

Data is kept in `data/db.json` (created on first use).
