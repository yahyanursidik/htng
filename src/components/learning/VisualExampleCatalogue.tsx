import LessonArt from "../guide/LessonArt";
import Listen from "../guide/Listen";
import Icon from "../guide/Icon";
import { guide } from "../../lib/guide";
import { useEffect, useState } from "preact/hooks";
import { concepts, examples, themes } from "../../learning/visual-examples/engine";
import { VisualObject } from "./VisualObject";
import "../../styles/visual-examples.css";
export default function VisualExampleCatalogue() {
  const [ready, setReady] = useState(false),
    [grade, setGrade] = useState("all"),
    [theme, setTheme] = useState("all");
  useEffect(() => setReady(true), []);
  const selected = examples.filter(
    (e) => (grade === "all" || e.grade === Number(grade)) && (theme === "all" || e.theme === theme),
  );
  return (
    <div class="example-catalogue">
      <div class="example-grades" role="group" aria-label="Pilih kelas">
        <strong>Kelas</strong>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button
            key={n}
            class="quiet"
            type="button"
            disabled={!ready}
            aria-pressed={grade === String(n)}
            onClick={() => {
              const next = grade === String(n) ? "all" : String(n);
              setGrade(next);
              guide(next === "all" ? "Semua kelas." : "Kelas " + n + ".");
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <div class="picture-picker" role="group" aria-label="Pilih gambar">
        {themes.map((t) => (
          <button
            key={t.id}
            type="button"
            class="quiet"
            disabled={!ready}
            aria-pressed={theme === t.id}
            onClick={() => {
              setTheme(theme === t.id ? "all" : t.id);
              guide(theme === t.id ? "Semua gambar." : t.name + ".");
            }}
          >
            <VisualObject theme={t.id} />
            {t.name}
          </button>
        ))}
      </div>
      <div class="catalogue-status">
        <p role="status">{selected.length} contoh tersedia.</p>
        {(grade !== "all" || theme !== "all") && (
          <button
            type="button"
            class="quiet"
            onClick={() => {
              setGrade("all");
              setTheme("all");
            }}
          >
            <Icon name="repeat" />
            Semua
          </button>
        )}
      </div>
      {[1, 2, 3, 4, 5, 6]
        .filter((n) => selected.some((e) => e.grade === n))
        .map((n) => (
          <section class="example-grade" id={`kelas-${n}`} key={n}>
            <h2>Kelas {n}</h2>
            {concepts
              .filter((c) => c.grade === n)
              .map((c) => (
                <section class="example-concept" id={c.id} key={c.id}>
                  <div class="example-concept-title">
                    <LessonArt topic={c.id} />
                    <h3>{c.name}</h3>
                    <Listen guidedOnly compact label={"Dengar " + c.name} text={c.name} />
                  </div>
                  <ul>
                    {selected
                      .filter((e) => e.concept === c.id)
                      .map((e) => (
                        <li key={e.id}>
                          <a
                            aria-label={themes.find((t) => t.id === e.theme)!.name + " · " + c.name}
                            href={`/contoh/${e.id}`}
                          >
                            <VisualObject theme={e.theme} />
                            <span>{themes.find((t) => t.id === e.theme)!.name}</span>
                          </a>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
          </section>
        ))}
      <div class="example-filters">
        <div class="example-filter">
          <label for="example-grade">Kelas</label>
          <select
            id="example-grade"
            value={grade}
            disabled={!ready}
            onChange={(e) => setGrade(e.currentTarget.value)}
          >
            <option value="all">Semua kelas</option>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                Kelas {n}
              </option>
            ))}
          </select>
        </div>
        <div class="example-filter">
          <label for="example-theme">Benda</label>
          <select
            id="example-theme"
            value={theme}
            disabled={!ready}
            onChange={(e) => setTheme(e.currentTarget.value)}
          >
            <option value="all">Semua benda</option>
            {themes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
