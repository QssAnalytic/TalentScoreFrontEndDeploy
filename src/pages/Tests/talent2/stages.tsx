import { AZ_UNIVERSITIES, DEGREES_FOR, Degree, Level3, OPT, TalentAnswers, ToolGroup } from './model'
import { COUNTRIES, MAJORS } from './lists'
import { AddButton, Chips, Entry, Grid2, Label, MonthYear, MultiChips, Q, Search, Section, Seg, Switch, Text } from './ui'

export type Update = (fn: (d: TalentAnswers) => void) => void
export interface StageProps {
	a: TalentAnswers
	update: Update
	miss: boolean // highlight unanswered questions
}

const has = (v: unknown) => v !== undefined && v !== null && String(v).trim() !== ''
const MULTI = '— bir neçəsini seçə bilərsiniz'
const OPTIONAL = '— istəyə bağlı'

// ================================================================ 1. Təhsil
export function EducationStage({ a, update, miss }: StageProps) {
	const e = a.education
	const setLevel = (level: string) =>
		update(d => {
			d.education.level = level
			const want = DEGREES_FOR[level] || []
			d.education.degrees = want.map(l => d.education.degrees.find(x => x.level === l) || { level: l })
			if (level !== 'Orta təhsil' && level !== 'Peşə təhsili') delete d.education.schoolGrade
		})
	const setDeg = (i: number, patch: Partial<Degree>) => update(d => Object.assign(d.education.degrees[i], patch))
	return (
		<>
			<Section title="Ümumi məlumat" />
			<Q label="Hazırda məşğuliyyətiniz" missing={miss && !has(e.occupation)}>
				<Chips label="Məşğuliyyət" options={OPT.occupation} value={e.occupation} onChange={v => update(d => void (d.education.occupation = v))} />
			</Q>
			<Q label="Ən yüksək təhsil səviyyəniz" missing={miss && !has(e.level)}>
				<Chips label="Təhsil səviyyəsi" options={OPT.level} value={e.level} onChange={setLevel} />
			</Q>
			{(e.level === 'Orta təhsil' || e.level === 'Peşə təhsili') && (
				<Q label="Orta məktəb göstəriciləriniz" missing={miss && !has(e.schoolGrade)}>
					<Chips label="Orta məktəb göstəriciləri" options={OPT.school} value={e.schoolGrade} onChange={v => update(d => void (d.education.schoolGrade = v))} />
				</Q>
			)}

			{e.degrees.map((deg, i) => {
				const az = !deg.country || deg.country === 'Azərbaycan'
				const local = deg.admission === 'Lokal imtahan' || deg.admission === 'Hər ikisi'
				return (
					<div key={deg.level} className="flex flex-col gap-5">
						<Section title={`${deg.level} təhsili`} />
						<Grid2>
							<div>
								<Label>Ölkə</Label>
								<Search label="Ölkə" options={COUNTRIES} value={deg.country} placeholder="Ölkəni axtarın" onChange={v => setDeg(i, { country: v })} />
							</div>
							<div>
								<Label>Universitet</Label>
								<Search label="Universitet" options={az ? AZ_UNIVERSITIES : []} value={deg.university} placeholder={az ? 'Universiteti axtarın' : 'Universitetin adı'} onChange={v => setDeg(i, { university: v })} />
							</div>
						</Grid2>
						<div>
							<Label>İxtisas</Label>
							<Search label="İxtisas" options={MAJORS} value={deg.major} placeholder="Məs. İnformasiya texnologiyaları" onChange={v => setDeg(i, { major: v })} />
						</div>
						<Q label="Təhsil müddəti" missing={miss && (!has(deg.start) || (!deg.current && !has(deg.end)))}>
							<Grid2>
								<div>
									<Label>Qəbul tarixi</Label>
									<MonthYear label="Qəbul tarixi" value={deg.start} onChange={v => setDeg(i, { start: v })} />
								</div>
								<div>
									<Label>Bitirmə tarixi</Label>
									<MonthYear label="Bitirmə tarixi" value={deg.end} disabled={deg.current} onChange={v => setDeg(i, { end: v })} />
								</div>
							</Grid2>
							<Switch label="Hal-hazırda oxuyuram" on={deg.current} onChange={v => setDeg(i, { current: v, ...(v ? { end: '' } : {}) })} />
						</Q>
						<Q label="Orta bal (GPA)" hint={OPTIONAL}>
							<div className="flex flex-wrap items-center gap-3">
								<div className="w-28">
									<Text label="GPA" inputMode="decimal" placeholder="3.6" value={deg.gpa} onChange={v => setDeg(i, { gpa: v.replace(/[^0-9.,]/g, '') })} />
								</div>
								<span className="text-[14px] text-[#6B7280]">/</span>
								<Seg label="Şkala" options={OPT.gpaScale} value={deg.gpaScale} onChange={v => setDeg(i, { gpaScale: v })} />
							</div>
						</Q>
						<Q label="Hansı meyarlarla qəbul olmusunuz?" missing={miss && !has(deg.admission)}>
							<Chips label="Qəbul meyarı" options={OPT.admission} value={deg.admission} onChange={v => setDeg(i, { admission: v })} />
						</Q>
						{local && (
							<Q label={az ? 'Qəbul imtahanı nəticəsi' : 'Lokal imtahan nəticəsi'} missing={miss && !(has(deg.examScore) && has(deg.examMax))}>
								<div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
									<div>
										<Label>İmtahanın adı</Label>
										<Text label="İmtahanın adı" placeholder={az ? 'DİM qəbul imtahanı' : 'İmtahanın adı'} value={deg.examName} onChange={v => setDeg(i, { examName: v })} />
									</div>
									<div>
										<Label>Topladığınız bal</Label>
										<Text label="Topladığınız bal" inputMode="decimal" placeholder="560" value={deg.examScore} onChange={v => setDeg(i, { examScore: v.replace(/[^0-9.,]/g, '') })} />
									</div>
									<div>
										<Label>Maksimal bal</Label>
										<Text label="Maksimal bal" inputMode="decimal" placeholder="700" value={deg.examMax} onChange={v => setDeg(i, { examMax: v.replace(/[^0-9.,]/g, '') })} />
									</div>
								</div>
							</Q>
						)}
					</div>
				)
			})}

			<Section title="Olimpiada" />
			<Q label="Fənn olimpiadasının qalibi olmusunuzmu?" missing={miss && !has(e.olympiad)}>
				<Chips
					label="Olimpiada"
					options={OPT.yesNo}
					value={e.olympiad}
					onChange={v =>
						update(d => {
							d.education.olympiad = v
							if (v === 'Bəli' && !d.education.olympiads.length) d.education.olympiads = [{}]
							if (v === 'Xeyr') d.education.olympiads = []
						})
					}
				/>
			</Q>
			{e.olympiad === 'Bəli' && (
				<>
					{e.olympiads.map((o, i) => (
						<Entry key={i} title={`Olimpiada ${i + 1}`} onRemove={e.olympiads.length > 1 ? () => update(d => void d.education.olympiads.splice(i, 1)) : undefined}>
							<div>
								<Label>Fənn</Label>
								<Chips label="Fənn" options={OPT.subjects} value={o.subject} onChange={v => update(d => void (d.education.olympiads[i].subject = v))} />
							</div>
							<Grid2>
								<div>
									<Label>Ən yüksək mərhələ</Label>
									<Chips label="Mərhələ" options={OPT.olympRound} value={o.round} onChange={v => update(d => void (d.education.olympiads[i].round = v))} />
								</div>
								<div>
									<Label>Tutduğunuz yer</Label>
									<Chips label="Yer" options={OPT.place4} value={o.place} onChange={v => update(d => void (d.education.olympiads[i].place = v))} />
								</div>
							</Grid2>
						</Entry>
					))}
					<AddButton onClick={() => update(d => void d.education.olympiads.push({}))}>Daha bir olimpiada əlavə et</AddButton>
				</>
			)}
		</>
	)
}

// ================================================================ 2. Dil bilikləri
export function LanguageStage({ a, update, miss }: StageProps) {
	const l = a.languages
	const chosen = l.items.map(i => i.lang)
	return (
		<>
			<Section title="Dillər" />
			<Q label="Hansı xarici dilləri bilirsiniz?" hint={MULTI} missing={miss && !l.none && !l.items.length}>
				<MultiChips
					label="Xarici dillər"
					options={OPT.langs}
					value={chosen}
					onToggle={v =>
						update(d => {
							d.languages.none = false
							const i = d.languages.items.findIndex(x => x.lang === v)
							if (i >= 0) d.languages.items.splice(i, 1)
							else d.languages.items.push({ lang: v })
						})
					}
					exclusive="Xarici dil bilmirəm"
					exclusiveOn={l.none}
					onExclusive={() =>
						update(d => {
							d.languages.none = !d.languages.none
							if (d.languages.none) d.languages.items = []
						})
					}
				/>
			</Q>
			{!l.none && l.items.length > 0 && <Section title="Səviyyə və sertifikat" />}
			{!l.none &&
				l.items.map((it, i) => {
					const certs = it.lang === 'İngilis dili' ? OPT.engCerts : [...(OPT.otherCerts[it.lang] || []), 'Digər', 'Yoxdur']
					const scores = it.cert ? OPT.certScores[it.cert] : undefined
					const set = (patch: object) => update(d => Object.assign(d.languages.items[i], patch))
					return (
						<Entry key={it.lang} title={it.lang} onRemove={() => update(d => void d.languages.items.splice(i, 1))}>
							<Q label="Səviyyə" missing={miss && !has(it.level)}>
								<div className="grid gap-2 sm:grid-cols-3">
									{OPT.cefr.map(([code, desc]) => (
										<button
											key={code}
											type="button"
											role="radio"
											aria-checked={it.level === code}
											onClick={() => set({ level: code })}
											className={`text-left rounded-xl border-[1.5px] px-3 py-2 transition-colors ${it.level === code ? 'border-[#12B886] bg-[#E6F8F1]' : 'border-[#E5E7EB] hover:border-[#12B886]'}`}
										>
											<span className={`block text-[14px] font-bold ${it.level === code ? 'text-[#0B6B4F]' : 'text-[#111]'}`}>{code}</span>
											<span className="block text-[12px] text-[#6B7280] leading-snug">{desc}</span>
										</button>
									))}
								</div>
							</Q>
							<Q label="Beynəlxalq sertifikat" missing={miss && !has(it.cert)}>
								<Chips label="Sertifikat" options={certs} value={it.cert} onChange={v => set({ cert: v, certScore: '' })} />
							</Q>
							{scores && (
								<Q label={`${it.cert} nəticəsi`} missing={miss && !has(it.certScore)}>
									<Chips label="Nəticə" options={scores} value={it.certScore} onChange={v => set({ certScore: v })} />
								</Q>
							)}
							{it.cert && !scores && it.cert !== 'Yoxdur' && (
								<div>
									<Label>Sertifikatın adı və nəticəsi {OPTIONAL}</Label>
									<Text label="Sertifikatın adı və nəticəsi" placeholder="Məs. Goethe B2, 85 / 100" value={it.certName} onChange={v => set({ certName: v })} />
								</div>
							)}
						</Entry>
					)
				})}
		</>
	)
}

// ================================================================ 3. İş təcrübəsi
export function WorkStage({ a, update, miss }: StageProps) {
	const w = a.work
	return (
		<>
			<Q label="İş təcrübəniz var?" missing={miss && !has(w.has)}>
				<Chips
					label="İş təcrübəsi"
					options={OPT.yesNo}
					value={w.has}
					onChange={v =>
						update(d => {
							d.work.has = v
							if (v === 'Bəli' && !d.work.jobs.length) d.work.jobs = [{}]
						})
					}
				/>
			</Q>
			{w.has === 'Bəli' && (
				<>
					<Section title="İş yerləri" />
					{w.jobs.map((j, i) => {
						const set = (patch: object) => update(d => Object.assign(d.work.jobs[i], patch))
						return (
							<Entry key={i} title={j.company || `İş yeri ${i + 1}`} onRemove={w.jobs.length > 1 ? () => update(d => void d.work.jobs.splice(i, 1)) : undefined}>
								<Grid2>
									<div>
										<Label>Müəssisə</Label>
										<Text label="Müəssisə" placeholder="Məs. Kapital Bank" value={j.company} onChange={v => set({ company: v })} />
									</div>
									<div>
										<Label>Vəzifə</Label>
										<Text label="Vəzifə" placeholder="Məs. Data analitik" value={j.position} onChange={v => set({ position: v })} />
									</div>
								</Grid2>
								<div>
									<Label>Sahə</Label>
									<Search label="Sahə" options={OPT.industries} value={j.industry} placeholder="Məs. Bank və maliyyə" onChange={v => set({ industry: v })} />
								</div>
								<Q label="İşin növü" missing={miss && !has(j.type)}>
									<Chips label="İşin növü" options={OPT.jobType} value={j.type} onChange={v => set({ type: v })} />
								</Q>
								<Q label="Peşəkarlıq dərəcəsi" missing={miss && !has(j.seniority)}>
									<Chips label="Peşəkarlıq dərəcəsi" options={OPT.seniority} value={j.seniority} onChange={v => set({ seniority: v })} />
								</Q>
								<Q label="Neçə nəfərə rəhbərlik edirsiniz?" missing={miss && !has(j.team)}>
									<Chips label="Komanda" options={OPT.team} value={j.team} onChange={v => set({ team: v })} />
								</Q>
								<Q label="İş müddəti" missing={miss && (!has(j.start) || (!j.current && !has(j.end)))}>
									<Grid2>
										<div>
											<Label>Başlama tarixi</Label>
											<MonthYear label="Başlama tarixi" value={j.start} onChange={v => set({ start: v })} />
										</div>
										<div>
											<Label>Ayrılma tarixi</Label>
											<MonthYear label="Ayrılma tarixi" value={j.end} disabled={j.current} onChange={v => set({ end: v })} />
										</div>
									</Grid2>
									<Switch label="Hal-hazırda burada çalışıram" on={j.current} onChange={v => set({ current: v, ...(v ? { end: '' } : {}) })} />
								</Q>
								<div>
									<Label>Əsas nailiyyətiniz {OPTIONAL}</Label>
									<Text label="Əsas nailiyyətiniz" placeholder="Məs. Hesabat hazırlama vaxtını 40% azaltdım" value={j.achievement} onChange={v => set({ achievement: v })} />
								</div>
							</Entry>
						)
					})}
					<AddButton onClick={() => update(d => void d.work.jobs.push({}))}>Daha bir iş yeri əlavə et</AddButton>
				</>
			)}
		</>
	)
}

// ================================================================ 4. Rəqəmsal bacarıqlar
export function DigitalStage({ a, update, miss }: StageProps) {
	const g = a.digital
	const groupNames = OPT.toolGroups.map(([, n]) => n)
	const chosenNames = OPT.toolGroups.filter(([id]) => g.groups.includes(id)).map(([, n]) => n)
	const toggleGroup = (name: string) => {
		const id = OPT.toolGroups.find(([, n]) => n === name)![0]
		update(d => {
			d.digital.none = false
			const i = d.digital.groups.indexOf(id)
			if (i >= 0) {
				d.digital.groups.splice(i, 1)
				if (id === 'other') d.digital.other = []
				else d.digital[id] = {}
			} else {
				d.digital.groups.push(id)
				if (id === 'other' && !d.digital.other.length) d.digital.other = [{}]
			}
		})
	}
	return (
		<>
			<Section title="Proqram növləri" />
			<Q label="Hansı proqramlar üzrə təcrübəniz var?" hint={MULTI} missing={miss && !g.none && !g.groups.length}>
				<MultiChips
					label="Proqram növləri"
					options={groupNames}
					value={chosenNames}
					onToggle={toggleGroup}
					exclusive="Yoxdur"
					exclusiveOn={g.none}
					onExclusive={() =>
						update(d => {
							d.digital = { ...d.digital, none: !d.digital.none, groups: [], office: {}, data: {}, programming: {}, design: {}, ai: {}, other: [] }
						})
					}
				/>
			</Q>
			{!g.none &&
				OPT.toolGroups
					.filter(([id]) => g.groups.includes(id) && id !== 'other')
					.map(([id, name]) => {
						const gid = id as ToolGroup
						const picked = Object.keys(g[gid] || {})
						return (
							<div key={id} className="flex flex-col gap-3">
								<Section title={name} />
								<Q label="Hansılarını bilirsiniz?" hint={MULTI} missing={miss && !picked.length}>
									<MultiChips
										label={name}
										options={OPT.tools[gid]}
										value={picked}
										onToggle={t =>
											update(d => {
												if (t in d.digital[gid]) delete d.digital[gid][t]
												else d.digital[gid][t] = ''
											})
										}
									/>
								</Q>
								{picked.length > 0 && (
									<div className="flex flex-col">
										{picked.map(t => (
											<div key={t} className={`flex flex-wrap items-center justify-between gap-3 py-2.5 border-b border-[#F1F3F5] last:border-b-0 ${miss && !g[gid][t] ? 'text-[#B26B00]' : ''}`}>
												<span className="text-[15px] font-semibold">{t}</span>
												<Seg label={`${t} səviyyəsi`} options={OPT.level3} value={g[gid][t]} onChange={v => update(d => void (d.digital[gid][t] = v as Level3))} />
											</div>
										))}
									</div>
								)}
							</div>
						)
					})}
			{!g.none && g.groups.includes('other') && (
				<div className="flex flex-col gap-3">
					<Section title="Digər proqramlar" />
					{g.other.map((o, i) => (
						<div key={i} className="flex flex-wrap items-center gap-3">
							<div className="flex-1 min-w-[200px]">
								<Text label="Proqramın adı" placeholder="Məs. AutoCAD, 1C, SAP" value={o.name} onChange={v => update(d => void (d.digital.other[i].name = v))} />
							</div>
							<Seg label="Səviyyə" options={OPT.level3} value={o.level} onChange={v => update(d => void (d.digital.other[i].level = v as Level3))} />
							{g.other.length > 1 && (
								<button type="button" aria-label="Sil" onClick={() => update(d => void d.digital.other.splice(i, 1))} className="text-[#9AA1AC] hover:text-[#111] px-2">
									✕
								</button>
							)}
						</div>
					))}
					<AddButton onClick={() => update(d => void d.digital.other.push({}))}>Proqram əlavə et</AddButton>
				</div>
			)}
		</>
	)
}

// ================================================================ 5. Sertifikatlar və kurslar
export function CertStage({ a, update, miss }: StageProps) {
	const c = a.certs
	return (
		<>
			<Q label="Peşəkar sertifikatınız və ya bitirdiyiniz kursunuz var?" missing={miss && !c.none && !c.items.length}>
				<Chips
					label="Sertifikat"
					options={OPT.yesNo}
					value={c.none ? 'Xeyr' : c.items.length ? 'Bəli' : undefined}
					onChange={v =>
						update(d => {
							d.certs.none = v === 'Xeyr'
							d.certs.items = v === 'Bəli' ? (d.certs.items.length ? d.certs.items : [{}]) : []
						})
					}
				/>
			</Q>
			{!c.none && c.items.length > 0 && <Section title="Sertifikatlar" />}
			{!c.none &&
				c.items.map((it, i) => {
					const set = (patch: object) => update(d => Object.assign(d.certs.items[i], patch))
					return (
						<Entry key={i} title={it.name || `Sertifikat ${i + 1}`} onRemove={() => update(d => void d.certs.items.splice(i, 1))}>
							<Grid2>
								<div>
									<Label>Sertifikatın və ya kursun adı</Label>
									<Search label="Sertifikatın adı" options={OPT.certNames} value={it.name} placeholder="Məs. PMP, ACCA, Google Data Analytics" onChange={v => set({ name: v })} />
								</div>
								<div>
									<Label>Verən təşkilat {OPTIONAL}</Label>
									<Text label="Verən təşkilat" placeholder="Məs. PMI, Coursera" value={it.issuer} onChange={v => set({ issuer: v })} />
								</div>
							</Grid2>
							<Q label="Sahə" missing={miss && !has(it.category)}>
								<Chips label="Sahə" options={OPT.certCategories} value={it.category} onChange={v => set({ category: v })} />
							</Q>
							<Q label="Alınma ili" missing={miss && !has(it.year)}>
								<div className="w-32">
									<Text label="Alınma ili" inputMode="numeric" placeholder="2024" value={it.year} onChange={v => set({ year: v.replace(/\D/g, '').slice(0, 4) })} />
								</div>
							</Q>
						</Entry>
					)
				})}
			{!c.none && c.items.length > 0 && <AddButton onClick={() => update(d => void d.certs.items.push({}))}>Daha bir sertifikat əlavə et</AddButton>}
		</>
	)
}

// ================================================================ 6. Yaradıcılıq və nailiyyətlər
export function CreativeStage({ a, update, miss }: StageProps) {
	const c = a.creative
	return (
		<>
			<Section title="Bacarıqlar" />
			<Q label="Hansı yaradıcı bacarıqlarınız var?" hint={MULTI} missing={miss && !c.none && !c.items.length}>
				<MultiChips
					label="Yaradıcı bacarıqlar"
					options={OPT.creative}
					value={c.items.map(i => i.skill)}
					onToggle={v =>
						update(d => {
							d.creative.none = false
							const i = d.creative.items.findIndex(x => x.skill === v)
							if (i >= 0) d.creative.items.splice(i, 1)
							else d.creative.items.push({ skill: v })
						})
					}
					exclusive="Yoxdur"
					exclusiveOn={c.none}
					onExclusive={() =>
						update(d => {
							d.creative.none = !d.creative.none
							if (d.creative.none) d.creative.items = []
						})
					}
				/>
			</Q>
			{!c.none && c.items.length > 0 && <Section title="Səviyyə və nailiyyət" />}
			{!c.none &&
				c.items.map((it, i) => {
					const set = (patch: object) => update(d => Object.assign(d.creative.items[i], patch))
					return (
						<Entry key={it.skill} title={it.skill} onRemove={() => update(d => void d.creative.items.splice(i, 1))}>
							<Q label="Səviyyə" missing={miss && !has(it.level)}>
								<Seg label="Səviyyə" options={OPT.amateurPro} value={it.level} onChange={v => set({ level: v })} />
							</Q>
							<Q label="Ən yüksək nailiyyətiniz" hint={OPTIONAL}>
								<Grid2>
									<div>
										<Label>Müsabiqə səviyyəsi</Label>
										<Chips label="Müsabiqə səviyyəsi" options={OPT.achRound} value={it.achRound} onChange={v => set({ achRound: v })} />
									</div>
									<div>
										<Label>Nəticə</Label>
										<Chips label="Nəticə" options={OPT.achPlace} value={it.achPlace} onChange={v => set({ achPlace: v })} />
									</div>
								</Grid2>
							</Q>
						</Entry>
					)
				})}
		</>
	)
}

// ================================================================ 7. İdman
export function SportStage({ a, update, miss }: StageProps) {
	const s = a.sport
	return (
		<>
			<Section title="İdman növləri" />
			<Q label="Hansı idman növləri ilə məşğul olmusunuz?" hint={MULTI} missing={miss && !s.none && !s.items.length}>
				<MultiChips
					label="İdman növləri"
					options={OPT.sports}
					value={s.items.map(i => i.sport)}
					onToggle={v =>
						update(d => {
							d.sport.none = false
							const i = d.sport.items.findIndex(x => x.sport === v)
							if (i >= 0) d.sport.items.splice(i, 1)
							else d.sport.items.push({ sport: v })
						})
					}
					exclusive="Yoxdur"
					exclusiveOn={s.none}
					onExclusive={() =>
						update(d => {
							d.sport.none = !d.sport.none
							if (d.sport.none) d.sport.items = []
						})
					}
				/>
			</Q>
			{!s.none && s.items.length > 0 && <Section title="Səviyyə və nəticələr" />}
			{!s.none &&
				s.items.map((it, i) => {
					const set = (patch: object) => update(d => Object.assign(d.sport.items[i], patch))
					return (
						<Entry key={it.sport} title={it.sport} onRemove={() => update(d => void d.sport.items.splice(i, 1))}>
							<Grid2>
								<Q label="Səviyyə" missing={miss && !has(it.level)}>
									<Seg label="Səviyyə" options={OPT.amateurPro} value={it.level} onChange={v => set({ level: v, ...(v === 'Həvəskar' ? { comp: '', place: '' } : {}) })} />
								</Q>
								<Q label="Neçə il məşğul olmusunuz?" missing={miss && !has(it.years)}>
									<Seg label="İllər" options={OPT.sportYears} value={it.years} onChange={v => set({ years: v })} />
								</Q>
							</Grid2>
							{it.level === 'Peşəkar' && (
								<Q label="Ən yüksək nəticəniz" missing={miss && !(has(it.comp) && has(it.place))}>
									<Grid2>
										<div>
											<Label>Ən yüksək yarış</Label>
											<Chips label="Yarış" options={OPT.comp} value={it.comp} onChange={v => set({ comp: v })} />
										</div>
										<div>
											<Label>Tutduğunuz yer</Label>
											<Chips label="Yer" options={OPT.place5} value={it.place} onChange={v => set({ place: v })} />
										</div>
									</Grid2>
								</Q>
							)}
						</Entry>
					)
				})}
		</>
	)
}
