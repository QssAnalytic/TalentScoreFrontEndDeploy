import { OPT, StageId, TalentAnswers, ToolGroup } from './model'

const join = (...p: (string | undefined | false)[]) => p.filter(Boolean).join(' · ')
const period = (s?: string, e?: string, cur?: boolean, now = 'hazırda') => (s ? `${s} – ${cur ? now : e || '…'}` : '')

// One line per answer group, for the review step.
export function summarize(a: TalentAnswers, id: StageId): string[] {
	const out: string[] = []
	if (id === 'education') {
		const e = a.education
		out.push(join(e.occupation, e.level, e.schoolGrade) || 'Cavab yoxdur')
		e.degrees.forEach(d => out.push(join(d.level, d.university, d.major, period(d.start, d.end, d.current, 'oxuyur'), d.gpa && `GPA ${d.gpa}/${d.gpaScale || '?'}`)))
		if (e.olympiad === 'Bəli') e.olympiads.forEach(o => out.push(join('Olimpiada', o.subject, o.round, o.place && `${o.place}-ci yer`)))
		else if (e.olympiad) out.push('Olimpiada: yoxdur')
	}
	if (id === 'languages') {
		if (a.languages.none) out.push('Xarici dil bilmir')
		a.languages.items.forEach(i => out.push(join(i.lang, i.level, i.cert && i.cert !== 'Yoxdur' && `${i.cert}${i.certScore ? ' ' + i.certScore : ''}`)))
	}
	if (id === 'work') {
		if (a.work.has === 'Xeyr') out.push('İş təcrübəsi yoxdur')
		a.work.jobs.forEach(j => out.push(join(j.position, j.company, j.seniority, period(j.start, j.end, j.current))))
	}
	if (id === 'digital') {
		if (a.digital.none) out.push('Yoxdur')
		OPT.toolGroups.forEach(([g, name]) => {
			if (!a.digital.groups.includes(g)) return
			if (g === 'other') out.push(`${name}: ${a.digital.other.map(o => join(o.name, o.level)).join(', ')}`)
			else out.push(`${name}: ${Object.entries(a.digital[g as ToolGroup]).map(([t, l]) => (l ? `${t} (${l})` : t)).join(', ')}`)
		})
	}
	if (id === 'certs') {
		if (a.certs.none) out.push('Yoxdur')
		a.certs.items.forEach(c => out.push(join(c.name, c.issuer, c.year)))
	}
	if (id === 'creative') {
		if (a.creative.none) out.push('Yoxdur')
		a.creative.items.forEach(c => out.push(join(c.skill, c.level, c.achRound && `${c.achRound}${c.achPlace ? ', ' + c.achPlace : ''}`)))
	}
	if (id === 'sport') {
		if (a.sport.none) out.push('Yoxdur')
		a.sport.items.forEach(s => out.push(join(s.sport, s.level, s.years && `${s.years} il`, s.comp && `${s.comp}${s.place ? ', ' + s.place + '-ci yer' : ''}`)))
	}
	return out.filter(Boolean).length ? out.filter(Boolean) : ['Cavab yoxdur']
}
