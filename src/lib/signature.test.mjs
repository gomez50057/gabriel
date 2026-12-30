import test from "node:test";
import assert from "node:assert/strict";
import { signature } from "./signature.mjs";

const data = {
  name: "Ana Gómez", job: "Diseño & desarrollo", company: "", phone: "+52 123 456 7890",
  email: "ana@example.com", website: "example.com", linkedin: "", logo: "",
};

test("exporta las tres plantillas con enlaces y texto plano", () => {
  for (const layout of ["classic", "compact", "stacked"]) {
    const { html, plain, errors } = signature(data, layout, "#047461");
    assert.deepEqual(errors, {});
    assert.match(html, /href="tel:\+521234567890"/);
    assert.match(html, /href="mailto:ana@example.com"/);
    assert.match(html, /href="https:\/\/example.com\/"/);
    assert.match(html, /Diseño &amp; desarrollo/);
    assert.ok(plain.includes("Ana Gómez\nDiseño & desarrollo"));
    assert.equal(html.includes("AG</div>"), layout !== "compact");
  }
});

test("escapa el contenido y descarta enlaces no válidos", () => {
  const { html, errors } = signature({
    ...data, name: '<b>"Ana"</b>', website: "javascript:alert(1)", logo: "data:text/html,test",
    linkedin: "http://example.org", email: "correo",
  }, "classic", "red;background:none");
  assert.ok(errors.website && errors.logo && errors.linkedin && errors.email);
  assert.match(html, /&lt;b&gt;&quot;Ana&quot;&lt;\/b&gt;/);
  assert.doesNotMatch(html, /<b>|javascript:|<img|background:none/);
});

test("la imagen de la firma conserva parámetros de consulta sin inyectar atributos", () => {
  const { html } = signature({ ...data, logo: 'https://example.org/image?a=42&b="test"' }, "classic");
  assert.match(html, /image\?a=42&amp;b=%22test%22/);
});
