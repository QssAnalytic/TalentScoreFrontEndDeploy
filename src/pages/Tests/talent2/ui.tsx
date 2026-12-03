import { ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'

// Small, self-contained form pieces for the talent test (white cards, black text,
// green for selected). Every control is a real button/input for keyboard use.

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

export const Section = ({ title }: { title: string }) => (
	<div className="flex items-center gap-3 text-[12px] font-bold tracking-[0.14em] uppercase text-[#12B886] pt-1">
		{title}
		<span className="flex-1 h-px bg-[#E5E7EB]" />
	</div>
)

export const Q = ({ label, hint, missing, children, id }: { label: string; hint?: string; missing?: boolean; children: ReactNode; id?: string }) => (
	<div id={id} className={cx('flex flex-col gap-2.5 scroll-mt-28', missing && 'rounded-xl ring-2 ring-[#F59F00]/60 ring-offset-8 ring-offset-white')}>
		<p className="text-[15px] font-semibold text-[#111]">
			{label} {hint && <span className="text-[13px] font-medium text-[#8B93A1]">{hint}</span>}
		</p>
		{children}
	</div>
)

export const Label = ({ children }: { children: ReactNode }) => <p className="text-[13px] text-[#6B7280] mb-1.5">{children}</p>

const chip = 'rounded-full border-[1.5px] px-4 py-2 text-[14px] font-medium transition-colors'
const chipOff = 'border-[#E5E7EB] bg-white text-[#111] hover:border-[#12B886]'
const chipOn = 'border-[#12B886] bg-[#E6F8F1] text-[#0B6B4F]'

const Tick = () => (
	<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="-ml-0.5 mr-1 inline">
		<path d="M5 12l5 5L20 7" />
	</svg>
)

export function Chips({ options, value, onChange, label }: { options: string[]; value?: string; onChange: (v: string) => void; label?: string }) {
	return (
		<div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
			{options.map(o => (
				<button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)} className={cx(chip, value === o ? chipOn : chipOff)}>
					{value === o && <Tick />}
					{o}
				</button>
			))}
		</div>
	)
}

// Multi-select chips. `exclusive` is a "none" option that clears the others.
export function MultiChips({ options, value, onToggle, exclusive, exclusiveOn, onExclusive, label }: { options: string[]; value: string[]; onToggle: (v: string) => void; exclusive?: string; exclusiveOn?: boolean; onExclusive?: () => void; label?: string }) {
	return (
		<div className="flex flex-wrap gap-2" role="group" aria-label={label}>
			{options.map(o => {
				const on = value.includes(o)
				return (
					<button key={o} type="button" aria-pressed={on} onClick={() => onToggle(o)} className={cx(chip, on ? chipOn : chipOff)}>
						{on && <Tick />}
						{o}
					</button>
				)
			})}
			{exclusive && (
				<button type="button" aria-pressed={!!exclusiveOn} onClick={onExclusive} className={cx(chip, exclusiveOn ? chipOn : chipOff)}>
					{exclusiveOn && <Tick />}
					{exclusive}
				</button>
			)}
		</div>
	)
}

// Segmented level control (A1…C2, İlkin/Orta/İrəli, Həvəskar/Peşəkar).
export function Seg({ options, value, onChange, label }: { options: string[]; value?: string; onChange: (v: string) => void; label?: string }) {
	return (
		<div className="inline-flex flex-wrap bg-[#F3F4F6] rounded-full p-[3px]" role="radiogroup" aria-label={label}>
			{options.map(o => (
				<button
					key={o}
					type="button"
					role="radio"
					aria-checked={value === o}
					onClick={() => onChange(o)}
					className={cx('rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors', value === o ? 'bg-white text-[#0B6B4F] shadow-[0_0_0_1.5px_#12B886]' : 'text-[#6B7280] hover:text-[#111]')}
				>
					{o}
				</button>
			))}
		</div>
	)
}

const box = 'flex items-center gap-2.5 h-[46px] rounded-xl border-[1.5px] border-[#E5E7EB] bg-white px-3.5 focus-within:border-[#12B886] transition-colors'
const inputCls = 'flex-1 min-w-0 h-full !border-0 !shadow-none !ring-0 !p-0 !rounded-none bg-transparent outline-none appearance-none text-[15px] text-[#111] placeholder:text-[#9AA1AC]'

export function Text({ value, onChange, placeholder, label, inputMode }: { value?: string; onChange: (v: string) => void; placeholder?: string; label: string; inputMode?: 'numeric' | 'decimal' | 'text' }) {
	return (
		<div className={box}>
			<input aria-label={label} className={inputCls} value={value || ''} placeholder={placeholder} inputMode={inputMode} onChange={e => onChange(e.target.value)} />
		</div>
	)
}

const SearchIcon = () => (
	<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8B93A1" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
		<circle cx="11" cy="11" r="7" />
		<path d="M20 20l-3.5-3.5" />
	</svg>
)

// Search box over a long list; typing a value that is not in the list is allowed.
export function Search({ value, onChange, options, placeholder, label }: { value?: string; onChange: (v: string) => void; options: string[]; placeholder?: string; label: string }) {
	const [open, setOpen] = useState(false)
	const [active, setActive] = useState(0)
	const ref = useRef<HTMLDivElement>(null)
	const listId = useId()
	const q = (value || '').toLocaleLowerCase('az')
	const matches = useMemo(() => {
		const list = q ? options.filter(o => o.toLocaleLowerCase('az').includes(q)) : options
		return list.slice(0, 8)
	}, [q, options])
	useEffect(() => {
		const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
		document.addEventListener('mousedown', close)
		return () => document.removeEventListener('mousedown', close)
	}, [])
	const pick = (o: string) => {
		onChange(o)
		setOpen(false)
	}
	const showList = open && matches.length > 0 && !(matches.length === 1 && matches[0] === value)
	return (
		<div ref={ref} className="relative">
			<div className={box}>
				<input
					role="combobox"
					aria-expanded={showList}
					aria-controls={listId}
					aria-autocomplete="list"
					aria-label={label}
					className={inputCls}
					value={value || ''}
					placeholder={placeholder || 'Axtarın…'}
					onFocus={() => setOpen(true)}
					onChange={e => {
						onChange(e.target.value)
						setOpen(true)
						setActive(0)
					}}
					onKeyDown={e => {
						if (!showList) return
						if (e.key === 'ArrowDown') {
							e.preventDefault()
							setActive(i => Math.min(i + 1, matches.length - 1))
						} else if (e.key === 'ArrowUp') {
							e.preventDefault()
							setActive(i => Math.max(i - 1, 0))
						} else if (e.key === 'Enter') {
							e.preventDefault()
							pick(matches[active])
						} else if (e.key === 'Escape') setOpen(false)
					}}
				/>
				<SearchIcon />
			</div>
			{showList && (
				<ul id={listId} role="listbox" className="absolute z-20 mt-1 w-full max-h-64 overflow-auto rounded-xl border border-[#E5E7EB] bg-white shadow-lg py-1">
					{matches.map((o, i) => (
						<li
							key={o}
							role="option"
							aria-selected={i === active}
							onMouseDown={e => {
								e.preventDefault()
								pick(o)
							}}
							onMouseEnter={() => setActive(i)}
							className={cx('px-3.5 py-2 text-[14px] cursor-pointer', i === active ? 'bg-[#E6F8F1] text-[#0B6B4F]' : 'text-[#111]')}
						>
							{o}
						</li>
					))}
				</ul>
			)}
		</div>
	)
}

const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr']

// Month + year as two selects ("2023-09"); works the same in every browser.
export function MonthYear({ value, onChange, label, disabled }: { value?: string; onChange: (v: string) => void; label: string; disabled?: boolean }) {
	const [y, m] = (value || '').split('-')
	const now = new Date().getFullYear()
	const years = Array.from({ length: 60 }, (_, i) => String(now + 6 - i))
	const set = (ny: string, nm: string) => onChange(ny && nm ? `${ny}-${nm}` : ny ? `${ny}-${nm || ''}` : '')
	const sel = 'h-full !border-0 !shadow-none !p-0 bg-transparent outline-none text-[15px] text-[#111] disabled:text-[#B4B9C2]'
	return (
		<div className={cx(box, disabled && 'opacity-40')} role="group" aria-label={label}>
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8B93A1" strokeWidth="2" aria-hidden="true">
				<rect x="3" y="5" width="18" height="16" rx="2" />
				<path d="M3 10h18M8 3v4M16 3v4" />
			</svg>
			<select aria-label={`${label} — ay`} disabled={disabled} className={cx(sel, 'flex-1 min-w-0')} value={m || ''} onChange={e => set(y || '', e.target.value)}>
				<option value="">Ay</option>
				{MONTHS.map((n, i) => (
					<option key={n} value={String(i + 1).padStart(2, '0')}>
						{n}
					</option>
				))}
			</select>
			<select aria-label={`${label} — il`} disabled={disabled} className={cx(sel, 'w-[76px]')} value={y || ''} onChange={e => set(e.target.value, m || '')}>
				<option value="">İl</option>
				{years.map(v => (
					<option key={v}>{v}</option>
				))}
			</select>
		</div>
	)
}

export function Switch({ on, onChange, label }: { on?: boolean; onChange: (v: boolean) => void; label: string }) {
	return (
		<button type="button" role="switch" aria-checked={!!on} onClick={() => onChange(!on)} className="inline-flex items-center gap-2.5 text-[14px] font-medium text-[#111] self-start">
			<span className={cx('relative w-[38px] h-[22px] rounded-full transition-colors', on ? 'bg-[#12B886]' : 'bg-[#D5D9E0]')}>
				<span className={cx('absolute top-[3px] w-4 h-4 rounded-full bg-white transition-all', on ? 'left-[19px]' : 'left-[3px]')} />
			</span>
			{label}
		</button>
	)
}

export function Entry({ title, onRemove, children, badge }: { title: string; onRemove?: () => void; children: ReactNode; badge?: string }) {
	return (
		<div className="rounded-[14px] border border-[#E5E7EB] p-4 sm:p-5 flex flex-col gap-4">
			<div className="flex items-center justify-between gap-3">
				<p className="text-[16px] font-bold text-[#111] flex items-center gap-2">
					{title}
					{badge && <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0B6B4F] bg-[#E6F8F1] rounded-full px-2 py-0.5">{badge}</span>}
				</p>
				{onRemove && (
					<button type="button" onClick={onRemove} aria-label={`${title} — sil`} className="w-8 h-8 grid place-items-center rounded-full text-[#9AA1AC] hover:bg-[#F3F4F6] hover:text-[#111]">
						<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
							<path d="M6 6l12 12M18 6L6 18" />
						</svg>
					</button>
				)}
			</div>
			{children}
		</div>
	)
}

export const AddButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
	<button type="button" onClick={onClick} className="self-start rounded-full border-[1.5px] border-dashed border-[#AEB5C1] px-4 py-2 text-[14px] font-semibold text-[#4B5563] hover:border-[#12B886] hover:text-[#0B6B4F]">
		+ {children}
	</button>
)

export const Grid2 = ({ children }: { children: ReactNode }) => <div className="grid gap-3 sm:grid-cols-2">{children}</div>

// Status icons shared by the stage cards and the legend.
export type StepStatus = 'done' | 'progress' | 'todo'
export const STATUS_LABEL: Record<StepStatus, string> = { done: 'Tamamlanıb', progress: 'Davam edir', todo: 'Başlanmayıb' }
export function StatusIcon({ status, small }: { status: StepStatus; small?: boolean }) {
	const style: Record<StepStatus, string> = {
		done: 'bg-[#12B886] text-white',
		progress: 'bg-[#FFF4DB] text-[#D98A00] border-[1.5px] border-[#F59F00]',
		todo: 'bg-white text-[#8B93A1] border-[1.5px] border-dashed border-[#AEB5C1]'
	}
	const paths: Record<StepStatus, JSX.Element> = {
		done: <path d="M5 12l5 5L20 7" />,
		progress: <path d="M9 6v12M15 6v12" />,
		todo: <path d="M8 5.5v13l11-6.5z" />
	}
	const s = small ? 12 : 14
	return (
		<span className={cx(small ? 'w-5 h-5' : 'w-[26px] h-[26px]', 'shrink-0 rounded-full grid place-items-center box-border', style[status])} role="img" aria-label={STATUS_LABEL[status]}>
			<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				{paths[status]}
			</svg>
		</span>
	)
}
