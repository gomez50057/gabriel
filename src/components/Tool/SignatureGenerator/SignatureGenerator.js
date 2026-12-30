"use client";

import { useRef, useState } from "react";
import { Code2, Copy, Download, Monitor, RotateCcw, Smartphone } from "lucide-react";
import { signature } from "@/lib/signature.mjs";
import { downloadBlob } from "@/lib/watermark/downloadFile";
import styles from "./SignatureGenerator.module.css";

const fields = [
  ["name", "Nombre completo", "Ana Torres", "name"],
  ["job", "Cargo", "Directora de diseño", "organization-title"],
  ["company", "Empresa", "Estudio Norte", "organization"],
  ["email", "Correo electrónico", "ana@example.com", "email"],
  ["phone", "Teléfono", "+52 771 000 0000", "tel"],
  ["website", "Sitio web", "www.example.com", "url"],
  ["linkedin", "LinkedIn", "linkedin.com/in/ana"],
  ["logo", "URL de foto o logotipo", "example.com/logo.png"],
];
const example = Object.fromEntries(fields.map(([key, , sample], index) => [key, index < 6 ? sample : ""]));
const blank = Object.fromEntries(fields.map(([key]) => [key, ""]));
const colors = ["#925719", "#132238", "#1456A1", "#047461", "#7B377C", "#A43142"];
const layouts = [["classic", "Clásica"], ["stacked", "Vertical"], ["compact", "Compacta"]];

export default function SignatureGenerator() {
  const [values, setValues] = useState(blank);
  const [layout, setLayout] = useState("classic");
  const [color, setColor] = useState(colors[0]);
  const [mobile, setMobile] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [manual, setManual] = useState(false);
  const [validate, setValidate] = useState(false);
  const preview = useRef(null);
  const data = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
  const empty = !Object.values(data).some(Boolean);
  const { html, plain, errors } = signature(empty ? example : data, layout, color);

  function clearStatus() {
    setFeedback("");
    setManual(false);
  }

  function reset() {
    if (!empty && !window.confirm("¿Borrar los datos de la firma?")) return;
    setValues(blank);
    setColor(colors[0]);
    setLayout("classic");
    setValidate(false);
    clearStatus();
  }

  async function exportSignature(action) {
    clearStatus();
    setValidate(true);
    const invalid = empty ? "name" : Object.keys(errors)[0];
    if (invalid) {
      document.getElementById("signature-" + invalid)?.focus();
      setFeedback("Revisa los campos señalados.");
      return;
    }
    if (action === "download") {
      const doc = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Firma</title></head><body>' + html + "</body></html>";
      downloadBlob(new Blob([doc], { type: "text/html;charset=utf-8" }), "firma.html");
      return;
    }
    try {
      if (action === "code") await navigator.clipboard.writeText(html);
      else await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      })]);
      setFeedback(action === "code" ? "Código HTML copiado." : "Firma copiada con formato.");
    } catch {
      if (action === "code") setManual(true);
      else {
        const selection = window.getSelection();
        selection.selectAllChildren(preview.current);
      }
      setFeedback("No se pudo copiar automáticamente. Copia la selección.");
    }
  }

  return (
    <div className={styles.tool}>
      <h1>Generador de firmas de correo</h1>
      <div className={styles.workspace}>
        <section>
          <div className={styles.bar}>
            <h2>Datos de contacto</h2>
            <button type="button" title="Restablecer firma" aria-label="Restablecer firma" onClick={reset}><RotateCcw size={18} /></button>
          </div>
          <div className={styles.fields}>
            {fields.filter(([key]) => key !== "logo" || layout !== "compact").map(([key, label, placeholder, auto]) => {
              const error = validate && (empty && key === "name" ? "Escribe tu nombre." : errors[key]);
              return (
                <label key={key}>
                  {label}{key === "name" && " *"}
                  <input id={"signature-" + key} autoComplete={auto || "off"} required={key === "name"}
                    inputMode={["email", "tel", "url"].includes(auto) ? auto : undefined}
                    type={["email", "tel"].includes(auto) ? auto : "text"} placeholder={placeholder}
                    maxLength={["logo", "linkedin", "website"].includes(key) ? 500 : 100}
                    aria-invalid={!!error} value={values[key]} onChange={event => {
                      setValues({ ...values, [key]: event.target.value });
                      clearStatus();
                    }} />
                  {error && <small>{error}</small>}
                </label>
              );
            })}
          </div>
          <h2>Diseño</h2>
          <div className={styles.segment} role="group" aria-label="Diseño de firma">
            {layouts.map(([key, label]) => (
              <button type="button" key={key} aria-pressed={layout === key}
                onClick={() => { setLayout(key); clearStatus(); }}>{label}</button>
            ))}
          </div>
          <div className={styles.colors} role="group" aria-label="Color de firma">
            {colors.map(shade => (
              <button type="button" key={shade} style={{ backgroundColor: shade }} aria-pressed={color === shade}
                aria-label={"Color " + shade} title={shade} onClick={() => { setColor(shade); clearStatus(); }} />
            ))}
            <input type="color" aria-label="Color personalizado" title="Color personalizado" value={color}
              onChange={event => { setColor(event.target.value); clearStatus(); }} />
          </div>
        </section>
        <section className={styles.output}>
          <div className={styles.bar}>
            <h2>{empty ? "Vista de ejemplo" : "Vista previa"}</h2>
            <div className={styles.devices}>
              <button type="button" aria-pressed={!mobile} title="Escritorio" aria-label="Escritorio" onClick={() => setMobile(false)}><Monitor size={18} /></button>
              <button type="button" aria-pressed={mobile} title="Móvil" aria-label="Móvil" onClick={() => setMobile(true)}><Smartphone size={18} /></button>
            </div>
          </div>
          <div className={styles.canvas}>
            <div className={styles.paper} data-mobile={mobile}>
              <div ref={preview} className={styles.preview} onClick={event => event.preventDefault()}
                dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={() => exportSignature("copy")}><Copy size={17} /> Copiar firma</button>
            <button type="button" onClick={() => exportSignature("code")} title="Copiar código HTML" aria-label="Copiar código HTML"><Code2 size={19} /></button>
            <button type="button" onClick={() => exportSignature("download")} title="Descargar HTML" aria-label="Descargar HTML"><Download size={18} /></button>
          </div>
          <p role="status">{feedback}</p>
          {manual && <textarea aria-label="Código HTML" autoFocus readOnly value={html} onFocus={e => e.target.select()} />}
        </section>
      </div>
    </div>
  );
}
