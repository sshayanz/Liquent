import type { ReactNode } from "react";

import { Md, useT } from "../i18n";

export function Page({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children: ReactNode }) {
  return (
    <article className="page">
      <header>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </header>
      {children}
    </article>
  );
}

export interface Prop {
  name: string;
  type: string;
  default?: string;
  /** In English, with `code` marked: it's translated as it's shown. */
  description: string;
}

export function Props({ rows }: { rows: Prop[] }) {
  const T = useT();
  return (
    <div className="props">
      <table>
        <thead>
          <tr>
            <th>{T("Prop")}</th>
            <th>{T("Type")}</th>
            <th>{T("Default")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>
                <code>{row.name}</code>
                <p>
                  <Md text={row.description} />
                </p>
              </td>
              <td>
                <code>{row.type}</code>
              </td>
              <td>{row.default ? <code>{row.default}</code> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
