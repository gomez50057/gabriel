function escape(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function webUrl(value) {
  if (!value || /\s/.test(value)) return "";
  try {
    const url = new URL(/^[a-z][\w+.-]*:/i.test(value) ? value : "https://" + value);
    if (url.protocol !== "https:" || url.username || url.password) return "";
    return url.href;
  } catch {
    return "";
  }
}

export function signature({ name, job, company, email, phone, website, linkedin, logo }, layout, color) {
  const accent = /^#[a-f\d]{6}$/i.test(color) ? color : "#925719";
  const errors = {};
  if (!name) errors.name = "Escribe tu nombre.";
  if (email && !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) errors.email = "Revisa la dirección de correo.";
  if (phone && !/^\+?[\d ().-]+$/.test(phone)) errors.phone = "Revisa el número de teléfono.";
  const site = webUrl(website);
  const profile = webUrl(linkedin);
  const image = webUrl(logo);
  for (const [key, value, url] of [["website", website, site], ["linkedin", linkedin, profile], ["logo", logo, image]]) {
    if (key === "logo" && layout === "compact") continue;
    if (value && !url) errors[key] = "Usa una dirección web HTTPS válida.";
  }

  const initials = name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase();
  const role = [job, company].filter(Boolean).join(" · ");
  const contacts = [
    [email, email && !errors.email && "mailto:" + email],
    [phone, phone && !errors.phone && "tel:" + phone.replace(/[^\d+]/g, "")],
    [website.replace(/^https:\/\//i, "").replace(/\/$/, ""), site],
    ["LinkedIn", profile],
  ].filter(([, url]) => url);
  const links = contacts.map(([text, href]) =>
    `<a href="${escape(href)}" style="color:#334155;text-decoration:none;">${escape(text)}</a>`
  ).join(layout === "compact" ? " &nbsp;|&nbsp; " : "<br>");
  const avatar = image
    ? `<img src="${escape(image)}" alt="" width="64" style="display:block;width:64px;height:auto;border:0;">`
    : `<div style="width:58px;text-align:center;background:${accent};color:white;font:bold 21px/58px Arial,sans-serif;border-radius:50%;">${escape(initials)}</div>`;
  const identity = `<strong style="font-size:19px;line-height:25px;color:${accent};">${escape(name)}</strong>` +
    (role ? `<br>${escape(role)}` : "");
  const cell = "font:14px/21px Arial,sans-serif;color:#1f2937;overflow-wrap:anywhere;";
  const details = links ? `<div style="font-size:13px;line-height:20px;padding-top:8px;">${links}</div>` : "";
  const html = `<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="max-width:100%;border-collapse:collapse;"><tbody>` +
    (layout === "stacked" ? `<tr><td style="padding-bottom:10px;">${avatar}</td></tr>` : "") +
    "<tr>" +
    (layout === "classic" ? `<td valign="top" style="padding-right:14px;">${avatar}</td>` : "") +
    `<td style="${cell}${layout === "classic" ? "padding-left:14px;border-left:2px solid " + accent + ";" : ""}">${identity}${details}</td></tr></tbody></table>`;
  const plain = [name, role, email, phone, site, profile].filter(Boolean).join("\n");
  return { html, plain, errors };
}
