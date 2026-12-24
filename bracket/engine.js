// The app's own bracket logic (bracket/src/lib/bracket.ts) with its types taken out.
(()=>{const tr=(s,v)=>s.replace(/\{(\w+)\}/g,(_,k)=>v[k]);
"use strict";
// Single-elimination bracket, derived from the team list plus the results entered so far.
// Results are stored by match key and name the winning team, so changing an early result
// automatically voids any later result that named a team no longer in that match.
const MAX_TEAMS = 128;
const MAX_LEAGUE = 32; // 496 games: past that a round robin stops being something people run by hand
const MAX_GROUPS = 64; // 8 groups of 8
const GROUP_COUNTS = [2, 4, 8];
/** Group counts that leave at least 3 teams a group (top 2 go through, so 2 a group would be pointless). */
const groupOptions = (n) => GROUP_COUNTS.filter((g) => n >= g * 3 && n <= MAX_GROUPS);
/** Swiss: enough rounds to leave one unbeaten team. */
const swissRounds = (n) => Math.max(1, Math.ceil(Math.log2(n)));
const NONE = -1;
const OPEN = -2;
const BEST_OF = [1, 3, 5, 7];
const RULES = ['standard', 'cricket', 'wins', 'chess']; // a slot nobody will ever fill (a bye); null means "not decided yet"
/** Seed numbers in bracket order, so 1 and 2 can only meet in the final: 8 → [1,8,4,5,2,7,3,6]. */
function seedOrder(size) {
    let order = [1];
    while (order.length < size) {
        const n = order.length * 2 + 1;
        order = order.flatMap((s) => [s, n - s]);
    }
    return order;
}
const bracketSize = (n) => 2 ** Math.ceil(Math.log2(Math.max(2, n)));
function play(t, key, round, index, a, b, from, draws = false) {
    const res = t.res[key];
    const slot = (x) => (x === null || x === NONE ? null : { team: x, seed: x + 1, name: t.teams[x], score: res?.scores?.[x], balls: res?.balls?.[x], kit: t.kits?.[x] ?? x, logo: t.logos?.[x] ?? undefined });
    const bye = a === NONE || b === NONE;
    let winner = null;
    let loser = null;
    if (bye) {
        // the other side walks through (or nobody, if both are empty); either way no one drops out
        winner = a === NONE ? b : a;
        loser = NONE;
    }
    else if (a !== null && b !== null && res && (res.winner === a || res.winner === b)) {
        winner = res.winner;
        loser = res.winner === a ? b : a;
    }
    else if (draws && a !== null && b !== null && res?.winner === NONE) {
        winner = loser = NONE;
    }
    return { key, round, index, a: slot(a), b: slot(b), winner, loser, bye, from };
}
/** Pairs neighbours round by round until one is left. Keys `${prefix}${round}-${index}`. */
function knockout(t, entrants, prefix) {
    const rs = [];
    for (let r = 0; entrants.length > 1; r++) {
        const round = [];
        for (let i = 0; i < entrants.length; i += 2) {
            const from = r ? [`${prefix}${r - 1}-${i}`, `${prefix}${r - 1}-${i + 1}`] : [];
            round.push(play(t, `${prefix}${r}-${i / 2}`, r, i / 2, entrants[i], entrants[i + 1], from));
        }
        rs.push(round);
        entrants = round.map((m) => m.winner);
    }
    return rs;
}
/**
 * Winners' bracket: the classic seeded knockout. Results are keyed `${round}-${index}`.
 * Typed: lines pair off in order; the last teams on the list take the byes, one each.
 */
function rounds(t) {
    const n = t.teams.length;
    const size = bracketSize(n);
    if (!t.typed)
        return knockout(t, seedOrder(size).map((s) => (s <= n ? s - 1 : NONE)), '');
    const playing = n - (size - n);
    const ids = t.teams.map((_, i) => i);
    return knockout(t, [...ids.slice(0, playing), ...ids.slice(playing).flatMap((i) => [i, NONE])], '');
}
/**
 * Losers' bracket for winners' rounds `wb`: round 0 pairs the first-round losers, then rounds alternate
 * between taking in the next winners' round's losers (order flipped every other time, to put off rematches)
 * and pairing survivors. Keys `L${round}-${index}`.
 */
function losers(t, wb) {
    const rs = [];
    let entrants = wb[0].map((m) => m.loser);
    let prev = [];
    for (let r = 0; r < 2 * (wb.length - 1); r++) {
        let round = [];
        if (r % 2 === 0) {
            for (let i = 0; i < entrants.length; i += 2)
                round.push(play(t, `L${r}-${i / 2}`, r, i / 2, entrants[i], entrants[i + 1], r ? [prev[i].key, prev[i + 1].key] : []));
        }
        else {
            const drop = (r + 1) / 2;
            const down = wb[drop].map((m) => m.loser);
            if (drop % 2)
                down.reverse();
            round = entrants.map((e, i) => play(t, `L${r}-${i}`, r, i, e, down[i], [prev[i].key]));
        }
        rs.push(round);
        prev = round;
        entrants = round.map((m) => m.winner);
    }
    return rs;
}
function roundName(r, total) {
    const left = total - r;
    if (left === 1)
        return tr('Final');
    if (left === 2)
        return tr('Semis');
    if (left === 3)
        return tr('Quarters');
    return tr('Round of {n}', { n: 2 ** left });
}
/**
 * Round robin by the circle method: everyone in `ids` plays everyone once, or twice with `t.twice`
 * (the rotation comes back round, sides swapped). Keys `${prefix}${matchday}-${index}`.
 */
function roundRobin(t, teams, prefix) {
    const ids = teams.slice();
    if (ids.length % 2)
        ids.push(NONE); // odd count: whoever meets NONE sits the matchday out
    const days = [];
    const once = ids.length - 1;
    for (let r = 0; r < once * (t.twice ? 2 : 1); r++) {
        const day = [];
        for (let i = 0; i < ids.length / 2; i++) {
            const [a, b] = r < once ? [ids[i], ids[ids.length - 1 - i]] : [ids[ids.length - 1 - i], ids[i]];
            if (a !== NONE && b !== NONE)
                day.push(play(t, `${prefix}${r}-${day.length}`, r, day.length, a, b, [], true));
        }
        days.push(day);
        ids.splice(1, 0, ids.pop()); // rotate everyone but the first
    }
    return days;
}
/** League: everyone plays everyone once. Keys `R${matchday}-${index}`. */
const fixtures = (t) => roundRobin(t, t.teams.map((_, i) => i), 'R');
const POINTS = { standard: [3, 1], cricket: [2, 1], wins: [1, 0.5], chess: [1, 0.5] };
/**
 * Table: 3 for a win (a Swiss bye counts as one), 1 for a draw. Ties split on score difference, then scored,
 * then seed; Swiss puts fewer losses (3-0 above 3-1) then Buchholz (opponents' points added up) first, since there not everyone met.
 */
function standings(t, days = fixtures(t)) {
    const rows = t.teams.map((name, team) => ({ team, name, p: 0, w: 0, d: 0, l: 0, f: 0, a: 0, pts: 0, bh: 0, sb: 0, nrr: 0 }));
    const swiss = t.format === 'swiss';
    const rule = swiss ? 'standard' : (t.rules ?? 'standard');
    const [win, tie] = POINTS[rule];
    const runs = rows.map(() => ({ rf: 0, bf: 0, ra: 0, bb: 0 })); // cricket: runs and balls, for and against
    const all = days.flat();
    for (const m of all) {
        if (m.bye && m.a && m.winner === m.a.team) {
            const r = rows[m.a.team];
            r.p++;
            r.w++;
        }
        if (m.winner === null || !m.a || !m.b)
            continue;
        for (const [me, them] of [[m.a, m.b], [m.b, m.a]]) {
            const r = rows[me.team];
            r.p++;
            r.f += me.score ?? 0;
            r.a += them.score ?? 0;
            if (m.winner === NONE)
                r.d++;
            else if (m.winner === me.team)
                r.w++;
            else
                r.l++;
            // shortcut: NRR counts balls actually faced; the all-out-counts-as-full-overs rule needs an overs limit per game, add it if leagues ask
            if (me.balls && them.balls) {
                const c = runs[me.team];
                c.rf += me.score ?? 0;
                c.bf += me.balls;
                c.ra += them.score ?? 0;
                c.bb += them.balls;
            }
        }
    }
    for (const r of rows)
        r.pts = r.w * win + r.d * tie;
    for (const [i, c] of runs.entries())
        if (c.bf && c.bb)
            rows[i].nrr = Math.round(((c.rf * 6) / c.bf - (c.ra * 6) / c.bb) * 1000) / 1000;
    for (const m of all) {
        if (m.winner === null || !m.a || !m.b)
            continue;
        rows[m.a.team].bh += rows[m.b.team].pts;
        rows[m.b.team].bh += rows[m.a.team].pts;
        // Sonneborn–Berger: the points of everyone you beat, half of everyone you drew
        for (const [me, them] of [[m.a.team, m.b.team], [m.b.team, m.a.team]])
            rows[me].sb += m.winner === me ? rows[them].pts : m.winner === NONE ? rows[them].pts / 2 : 0;
    }
    const tiebreak = (x, y) => (swiss ? x.l - y.l || y.bh - x.bh : rule === 'cricket' ? y.nrr - x.nrr : rule === 'chess' ? y.sb - x.sb : 0);
    return rows.sort((x, y) => y.pts - x.pts || tiebreak(x, y) || y.f - y.a - (x.f - x.a) || y.f - x.f || x.team - y.team);
}
const LETTERS = 'ABCDEFGH';
const groupName = (g) => tr('Group {g}', { g: LETTERS[g] });
/** Snake draft from the seed list, so each group gets one team from every pot: 8 into 2 → A 1,4,5,8 · B 2,3,6,7. */
function groupsOf(n, g, typed = false) {
    const gs = Array.from({ length: g }, () => []);
    for (let i = 0; i < n; i++) {
        if (typed) {
            gs[Math.floor((i * g) / n)].push(i); // as typed: the first lines fill group A, and so on
            continue;
        }
        const row = Math.floor(i / g);
        gs[row % 2 ? g - 1 - (i % g) : i % g].push(i);
    }
    return gs;
}
/**
 * Group stage, then a knockout of the top two from each group. Group games are keyed `${letter}${day}-${i}`,
 * knockout games `K${round}-${i}`. Group winners take the top seeds and meet another group's runner-up first.
 */
function groupStage(t) {
    const gs = groupsOf(t.teams.length, t.groups ?? 2, t.typed);
    const each = gs.map((ids, g) => roundRobin(t, ids, LETTERS[g]));
    const days = Array.from({ length: Math.max(...each.map((e) => e.length)) }, (_, r) => each.flatMap((e) => e[r] ?? []));
    const table = standings(t, days);
    const tables = gs.map((ids) => table.filter((s) => ids.includes(s.team)));
    const through = each.map((e, g) => (e.every((d) => d.every((m) => m.winner !== null)) ? [tables[g][0].team, tables[g][1].team] : [null, null]));
    const ko = knockout(t, seedOrder(gs.length * 2).map((s) => (s <= gs.length ? through[s - 1][0] : through[s - gs.length - 1][1])), 'K');
    return { days, tables, ko };
}
const pk = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
/** Pairs down the table, skipping rematches; backtracks when the bottom gets stuck. */
function pairUp(order, met) {
    let budget = 20000;
    const go = (left) => {
        if (!left.length)
            return [];
        const [a, ...rest] = left;
        for (let i = 0; i < rest.length && budget-- > 0; i++) {
            if (met.has(pk(a, rest[i])))
                continue;
            const tail = go(rest.filter((_, j) => j !== i));
            if (tail)
                return [[a, rest[i]], ...tail];
        }
        return null;
    };
    // shortcut: past the search budget rematches are allowed straight down the table; only bites with far more rounds than log2(n)
    return go(order) ?? order.flatMap((a, i) => (i % 2 ? [] : [[a, order[i + 1]]]));
}
/**
 * Swiss: each round pairs teams on the same points who haven't met, once the round before is finished.
 * Round 1 is top half against bottom half (typed: 1v2, 3v4…). Odd counts: the lowest-ranked team without
 * a bye sits out and takes the win. Keys `S${round}-${i}`; fixed-round Swiss shows rounds not drawn yet as
 * empty games. With `cut`, only teams short of `cut` wins and `cut` losses are paired, no draws, and it ends
 * when everyone is through or out, so rounds appear one at a time.
 */
function swiss(t) {
    const n = t.teams.length;
    const cut = t.cut;
    const rs = [];
    for (let r = 0; r < (cut ? 4 * cut + n : swissRounds(n)); r++) {
        if (!rs.every((round) => round.every((m) => m.winner !== null))) {
            if (cut)
                break;
            rs.push(Array.from({ length: Math.floor(n / 2) }, (_, i) => play(t, `S${r}-${i}`, r, i, null, null, [])));
            continue;
        }
        const played = rs.flat();
        let order = standings(t, rs)
            .filter((s) => !cut || (s.w < cut && s.l < cut))
            .map((s) => s.team);
        if (!order.length)
            break;
        let bye = null;
        if (order.length % 2) {
            const had = new Set(played.filter((m) => m.bye).map((m) => m.a?.team));
            bye = order.findLast((x) => !had.has(x)) ?? order.at(-1);
            order = order.filter((x) => x !== bye);
        }
        const half = order.length / 2;
        const pairs = r > 0 ? pairUp(order, new Set(played.filter((m) => m.a && m.b).map((m) => pk(m.a.team, m.b.team))))
            : t.typed ? order.flatMap((a, i) => (i % 2 ? [] : [[a, order[i + 1]]]))
                : order.slice(0, half).map((a, i) => [a, order[i + half]]);
        const round = pairs.map(([a, b], i) => play(t, `S${r}-${i}`, r, i, a, b, [], !cut));
        if (bye !== null)
            round.push(play(t, `S${r}-${round.length}`, r, round.length, bye, NONE, []));
        rs.push(round);
    }
    return rs;
}
// Saved tournaments are never mutated (every change makes a new object), so one draw per object is enough:
// home cards, courts and the bracket screen all ask for the same draw on every render.
// The res check also catches a caller that swaps in a new results object on the same tournament.
const drawn = new WeakMap();
function draw(t) {
    const hit = drawn.get(t);
    if (hit && hit.res === t.res)
        return hit.d;
    const d = series(t, build(t));
    drawn.set(t, { res: t.res, d });
    return d;
}
/**
 * Knockout rounds get their series length ("Semis · Bo3", the final's own if set), and with `t.legs`
 * every knockout tie but the final is marked two-legged. Table rounds are left alone.
 */
function series(t, d) {
    for (const s of d.sections) {
        if (s.title === 'Groups' || s.title === 'League')
            continue;
        s.labels = s.labels.map((label, r) => {
            const final = s.title === 'Grand final' || (!d.double && s.title === 'Knockout' && r === s.rounds.length - 1);
            // shortcut: legs only in single-elim and groups knockouts; double elim and the 3rd-place game stay one game
            if (t.legs && s.title === 'Knockout' && !final)
                for (const m of s.rounds[r])
                    m.legs = !m.bye;
            const n = final ? (t.finalBestOf ?? t.bestOf) : t.bestOf;
            return n && n > 1 ? `${label} · Bo${n}` : label;
        });
    }
    return d;
}
function build(t) {
    if (t.format === 'league' || t.format === 'swiss') {
        const sw = t.format === 'swiss';
        const days = sw ? swiss(t) : fixtures(t);
        const done = days.every((d) => d.every((m) => m.winner !== null));
        const table = standings(t, days);
        return { sections: [{ title: sw ? 'Swiss' : 'League', rounds: days, labels: days.map((_, r) => (sw ? tr('Round {n}', { n: r + 1 }) : tr('Matchday {n}', { n: r + 1 }))) }], champion: done && days.length ? table[0].team : null, double: false, league: !(sw && t.cut), tables: [table], swiss: sw, cut: sw ? t.cut : undefined };
    }
    if (t.format === 'groups') {
        const { days, tables, ko } = groupStage(t);
        return {
            sections: [
                { title: 'Groups', rounds: days, labels: days.map((_, r) => tr('Matchday {n}', { n: r + 1 })) },
                { title: 'Knockout', rounds: ko, labels: ko.map((_, r) => roundName(r, ko.length)) },
            ],
            champion: ko.at(-1)[0].winner,
            double: false,
            league: false,
            tables,
        };
    }
    const wb = rounds(t);
    const wbFinal = wb.at(-1)[0];
    // two teams can't run a losers' bracket, so a double draw of 2 plays as single
    if (t.format !== 'double' || wb.length < 2) {
        const sections = [{ title: 'Knockout', rounds: wb, labels: wb.map((_, r) => roundName(r, wb.length)) }];
        const semis = wb.at(-2);
        // both semi losers must be real teams: a bye in the semis leaves nobody to play for third
        if (t.third && semis && semis.every((m) => !m.bye))
            sections.push({ title: '3rd place', rounds: [[play(t, 'T0', 0, 0, semis[0].loser, semis[1].loser, [])]], labels: [tr('3rd place')] });
        return { sections, champion: wbFinal.winner, double: false, league: false };
    }
    const lb = losers(t, wb);
    const g0 = play(t, 'G0', 0, 0, wbFinal.winner, lb.at(-1)[0].winner, []);
    const gf = [[g0]];
    let champion = g0.winner;
    // the lower-side champ has one loss, the upper-side champ none: if the lower side wins, play it again
    if (g0.winner !== null && g0.winner === g0.b?.team) {
        const g1 = play(t, 'G1', 1, 0, g0.a.team, g0.b.team, ['G0']);
        gf.push([g1]);
        champion = g1.winner;
    }
    return {
        sections: [
            { title: 'Upper bracket', rounds: wb, labels: wb.map((_, r) => roundName(r, wb.length)) },
            { title: 'Lower bracket', rounds: lb, labels: lb.map((_, r) => (r === lb.length - 1 ? tr('Final') : tr('Round {n}', { n: r + 1 }))) },
            { title: 'Grand final', rounds: gf, labels: [tr('Grand final'), tr('Decider')] },
        ],
        champion,
        double: true,
        league: false,
    };
}
const formatName = (d) => (d.swiss ? tr('Swiss') : d.league ? tr('League') : d.tables ? tr('Groups') : d.double ? tr('Double elim') : tr('Knockout'));
/** Label of the first round still waiting on a result, for the list screen. */
function stage(d) {
    for (const s of d.sections)
        for (const [r, round] of s.rounds.entries())
            if (round.some((m) => m.winner === null))
                return d.double && s.title !== 'Grand final' ? `${s.title === 'Upper bracket' ? tr('Upper') : tr('Lower')} · ${s.labels[r]}` : s.labels[r];
    return '';
}
/** Fisher–Yates, so "shuffle seeds" gives every order the same chance. */
function shuffle(xs, rand = Math.random) {
    const a = xs.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
/** One team per line; blank lines dropped, names trimmed and capped. */
const parseTeams = (text) => text
    .split('\n')
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, MAX_TEAMS);
const games = (d) => d.sections.flatMap((s) => s.rounds.flat()).filter((m) => !m.bye);
/** Games that need playing (byes don't count), and how many have a winner. */
function progress(d) {
    const gs = games(d);
    return { played: gs.filter((m) => m.winner !== null).length, total: gs.length };
}
/** The first game with both teams known and no winner yet. */
const upNext = (d) => games(d).find((m) => m.a && m.b && m.winner === null) ?? null;
/**
 * Keeps each game on its court until it has a winner; an empty court takes the next open game whose
 * teams aren't already playing on another court.
 */
function assignCourts(t) {
    if (!t.courts)
        return [];
    const open = new Map(games(draw(t))
        .filter((m) => m.a && m.b && m.winner === null)
        .map((m) => [m.key, [m.a.team, m.b.team]]));
    const busy = new Set();
    // keep what's on, unless it finished or (from an edited result) clashes with an earlier court
    const on = Array.from({ length: t.courts }, (_, i) => t.on?.[i] ?? null).map((k) => {
        const teams = k ? open.get(k) : undefined;
        if (!teams || teams.some((x) => busy.has(x)))
            return null;
        teams.forEach((x) => busy.add(x));
        return k;
    });
    return on.map((k) => {
        if (k)
            return k;
        const next = [...open].find(([key, teams]) => !on.includes(key) && !teams.some((x) => busy.has(x)));
        if (!next)
            return null;
        next[1].forEach((x) => busy.add(x));
        on.push(next[0]); // so a later court can't take it too
        return next[0];
    });
}
const COURTS = [0, 2, 3, 4, 6, 8];
const LOGO_NAME = /^[a-z0-9]{1,40}\.jpg$/;
const FORMATS = ['single', 'double', 'league', 'groups', 'swiss'];
const int = (v, lo, hi) => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : undefined);
/**
 * Brackets from a backup file, rebuilt field by field: the file may be edited or from anywhere, so
 * anything malformed is dropped rather than trusted. Logo images come back as base64, keyed by file name.
 */
function parseBackup(text) {
    let data;
    try {
        data = JSON.parse(text);
    }
    catch {
        return { brackets: [], logos: {} };
    }
    const d = (data ?? {});
    const brackets = [];
    for (const raw of Array.isArray(d.brackets) ? d.brackets : []) {
        const b = (raw ?? {});
        if (typeof b.id !== 'string' || !/^[a-z0-9]{1,40}$/.test(b.id) || !Array.isArray(b.teams))
            continue;
        const teams = parseTeams(b.teams.filter((x) => typeof x === 'string').join('\n'));
        if (teams.length !== b.teams.length || teams.length < 2)
            continue; // a dropped name would shift every result
        const format = FORMATS.includes(b.format) ? b.format : 'single';
        const groups = format === 'groups' ? int(b.groups, 2, 8) : undefined;
        if (format === 'groups' && !groupOptions(teams.length).includes(groups ?? 0))
            continue;
        if (format === 'league' && teams.length > MAX_LEAGUE)
            continue;
        const res = {};
        for (const [k, v] of Object.entries(typeof b.res === 'object' && b.res ? b.res : {})) {
            const r = (v ?? {});
            const winner = int(r.winner, OPEN, teams.length - 1);
            if (winner === undefined || k.length > 20)
                continue;
            const perTeam = (raw, hi) => {
                const out = {};
                for (const [team, v] of Object.entries(typeof raw === 'object' && raw ? raw : {})) {
                    const ti = int(Number(team), 0, teams.length - 1);
                    const sv = int(v, 0, hi);
                    if (ti !== undefined && sv !== undefined)
                        out[ti] = sv;
                }
                return Object.keys(out).length ? out : undefined;
            };
            const legs = Array.isArray(r.legs) ? r.legs.slice(0, 2).map((l) => perTeam(l, 999) ?? {}) : undefined;
            res[k] = { winner, scores: perTeam(r.scores, 999), balls: perTeam(r.balls, 6000), legs };
        }
        const logos = Array.isArray(b.logos) && b.logos.length === teams.length ? b.logos.map((x) => (typeof x === 'string' && LOGO_NAME.test(x) ? x : null)) : undefined;
        const kits = Array.isArray(b.kits) && b.kits.length === teams.length ? b.kits.map((x, i) => int(x, 0, 99) ?? i) : undefined;
        brackets.push({
            id: b.id,
            name: typeof b.name === 'string' && b.name.trim() ? b.name.trim().slice(0, 60) : tr('Untitled draw'),
            teams,
            res,
            created: int(b.created, 0, Number.MAX_SAFE_INTEGER) ?? Date.now(),
            format,
            third: b.third === true || undefined,
            groups,
            typed: b.typed === true || undefined,
            cut: format === 'swiss' ? int(b.cut, 1, 5) : undefined,
            twice: b.twice === true || undefined,
            rules: RULES.includes(b.rules) ? b.rules : undefined,
            bestOf: BEST_OF.includes(int(b.bestOf, 1, 7) ?? 0) ? int(b.bestOf, 1, 7) : undefined,
            finalBestOf: BEST_OF.includes(int(b.finalBestOf, 1, 7) ?? 0) ? int(b.finalBestOf, 1, 7) : undefined,
            legs: b.legs === true || undefined,
            courts: COURTS.includes(int(b.courts, 0, 8) ?? -1) ? int(b.courts, 0, 8) || undefined : undefined,
            kits,
            logos: logos?.some(Boolean) ? logos : undefined,
        });
    }
    const logos = {};
    for (const [k, v] of Object.entries(typeof d.logos === 'object' && d.logos ? d.logos : {}))
        if (LOGO_NAME.test(k) && typeof v === 'string' && v.length < 200_000 && /^[A-Za-z0-9+/=]+$/.test(v))
            logos[k] = v;
    return { brackets, logos };
}

window.B={MAX_TEAMS,MAX_LEAGUE,MAX_GROUPS,GROUP_COUNTS,groupOptions,swissRounds,NONE,OPEN,BEST_OF,seedOrder,bracketSize,rounds,roundName,fixtures,standings,groupName,groupsOf,draw,formatName,stage,shuffle,parseTeams,progress,upNext,assignCourts,COURTS,parseBackup};})();
