import { site } from "../site.config";
import { stack } from "../content/stack";
import { Mark } from "./Stack";
import { Section } from "./Section";

/** The tools, as a wrap of chips. Same marks the /experience page uses. */
export function Skills() {
  return (
    <Section id="skills" title={site.headings.skills}>
      <ul className="reveal flex flex-wrap gap-2">
        {stack.map(({ label, mark }) => (
          <li
            key={label}
            className="flex items-center gap-2 rounded-full border border-gray-alpha-300 px-3 py-2 text-[13px] leading-none text-gray-1000 transition-colors duration-150 ease-geist hover:bg-gray-100"
          >
            <span className="text-quiet">
              <Mark mark={mark} />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </Section>
  );
}
