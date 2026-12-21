// 눌러서 고르는 선택지 묶음. 하나만(single) / 여러 개(multi) 둘 다 써요.
// 고르면 옅은 초록 바탕에 초록 테두리가 생기고 체크가 톡 튀어나와요 (짙게 뒤집지 않아 글자가 그대로 잘 읽혀요).
import { CheckIcon } from './icons';

interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string; // 선택지 아래 한 줄 설명
}

interface Props<T extends string> {
  options: Option<T>[];
  value: T | T[] | null;
  onChange: (v: T) => void;
  columns?: 1 | 2;
  name: string; // 접근성용 그룹 이름
}

export default function ChoiceGroup<T extends string>({ options, value, onChange, columns = 2, name }: Props<T>) {
  const isOn = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);

  return (
    <div role="group" aria-label={name} className={`grid gap-2 ${columns === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {options.map((o) => {
        const on = isOn(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`press flex items-center gap-3 rounded-[18px] px-4 py-3.5 text-left ${
              on
                ? 'bg-brand/10 text-brand-deep ring-2 ring-brand'
                : 'bg-white text-ink ring-1 ring-line hover:bg-mist'
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">{o.label}</span>
              {o.hint && (
                <span className={`mt-0.5 block text-[13px] leading-snug ${on ? 'text-brand-dark' : 'text-sub'}`}>
                  {o.hint}
                </span>
              )}
            </span>
            <span
              aria-hidden
              className={`flex size-[22px] shrink-0 items-center justify-center rounded-full ${
                on ? 'animate-pop bg-brand-dark text-white' : 'border-2 border-line'
              }`}
            >
              {on && <CheckIcon size={13} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
