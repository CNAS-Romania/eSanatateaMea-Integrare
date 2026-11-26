const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const ERROR_CODE_URL = "urn:esm:error-code";
const TOKEN_MARGIN_SECONDS = 30;
const ZONE = "Europe/Bucharest";
const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const SLOT_KEY_VECTOR = { codParafa: "P-123456", locationId: "5f2c7a31-8b64-4d09-b1e2-77aa3c4d5e60", start: "2026-09-15T10:00:00+03:00", end: "2026-09-15T10:30:00+03:00", slotKey: "51c4f05bcbb7b0213bd7494e0d513037" };
function parseBody(res) {
  const raw = res.getBody();
  if (typeof raw !== "string") return raw || {};
  try {
    return JSON.parse(raw || "{}");
  } catch (e) {
    return {};
  }
}
function errorCodeOf(body) {
  const issue = ((body || {}).issue || [])[0] || {};
  const codeExtension = (issue.extension || []).find((ext) => ext.url === ERROR_CODE_URL);
  return codeExtension ? codeExtension.valueString : void 0;
}
function read(res) {
  const body = parseBody(res);
  return { body, errorCode: errorCodeOf(body) };
}
function publishedErrorCodes(bru) {
  const file = path.resolve(bru.cwd(), "..", "..", "code-systems", "error-codes.json");
  const codeSystem = JSON.parse(fs.readFileSync(file, "utf8"));
  return codeSystem.values.filter((value) => value.status === "active").map((value) => value.code);
}
async function send(bru, { method, url, headers, data }) {
  try {
    const response = await bru.sendRequest({ method, url, headers, data });
    return { status: response.status, body: response.data || {}, headers: response.headers || {} };
  } catch (error) {
    if (!error.response) throw error;
    return { status: error.response.status, body: error.response.data || {}, headers: error.response.headers || {} };
  }
}
function isSet(value) {
  const text = value === void 0 || value === null ? "" : String(value).trim();
  return text !== "" && !text.startsWith("<") && !text.includes("{{");
}
function skipUnless(bru, condition, reason) {
  if (condition) return false;
  console.log("[SKIP] " + reason);
  if (!bru.runner || !bru.runner.skipRequest) throw new Error("[SKIP] " + reason);
  bru.runner.skipRequest();
  return true;
}
function nowSeconds() {
  return Math.floor(Date.now() / 1e3);
}
function isoSeconds(value) {
  return new Date(value).toISOString().replace(/\.\d{3}Z$/, "Z");
}
function newIdempotencyKey() {
  return crypto.randomUUID();
}
function slotKey(codParafa, locationId, start, end) {
  const raw = [codParafa, locationId, isoSeconds(start), isoSeconds(end)].join("|");
  return crypto.createHash("sha256").update(raw, "utf8").digest("hex").substring(0, 32);
}
function checkSlotKeyVector() {
  const vector = SLOT_KEY_VECTOR;
  const actual = slotKey(vector.codParafa, vector.locationId, vector.start, vector.end);
  if (actual !== vector.slotKey) {
    throw new Error("slotKey does not match the reference vector: expected " + vector.slotKey + ", got " + actual);
  }
}
function newLocalBookingReference(bookingReferencePrefix) {
  const bytes = crypto.randomBytes(26);
  let text = "";
  for (let i = 0; i < 26; i++) text += CROCKFORD[bytes[i] % 32];
  return bookingReferencePrefix + text;
}
function offsetOf(day) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, timeZoneName: "longOffset" }).formatToParts(new Date(day + "T12:00:00Z"));
  const name = parts.find((part) => part.type === "timeZoneName").value;
  return name === "GMT" ? "+00:00" : name.replace("GMT", "");
}
function testDay(bru) {
  const configured = bru.getEnvVar("windowDay");
  if (isSet(configured)) return configured;
  const day = new Date();
  day.setUTCDate(day.getUTCDate() + 2);
  while (day.getUTCDay() !== 1) day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().substring(0, 10);
}
function testWindow(bru, from, to) {
  const day = testDay(bru);
  const offset = offsetOf(day);
  const start = day + "T" + from + ":00" + offset;
  const end = day + "T" + to + ":00" + offset;
  return { day, start, end, key: slotKey(bru.getEnvVar("codParafa"), bru.getEnvVar("locationId"), start, end) };
}
function windowBody(bru, published) {
  return { resourceType: "Slot", id: published.key, extension: [{ url: "urn:esm:ext:services", valueString: bru.getEnvVar("serviceId") }], schedule: { reference: "Schedule/" + bru.getEnvVar("scheduleId") }, status: "free", start: published.start, end: published.end };
}
async function publishWindow(bru, published) {
  const { status, body } = await send(bru, { method: "PUT", url: bru.getEnvVar("api") + "/Slot/" + published.key, headers: { Authorization: "Bearer " + bru.getVar("token"), Accept: "application/fhir+json", "Content-Type": "application/fhir+json", "Idempotency-Key": newIdempotencyKey() }, data: JSON.stringify(windowBody(bru, published)) });
  if (status !== 200 && status !== 201) {
    throw new Error("Publishing the window failed status=" + status + " code=" + errorCodeOf(body));
  }
}
async function publishWindowIfMissing(bru, published) {
  const { status, body } = await send(bru, { method: "GET", url: bru.getEnvVar("api") + "/Slot?schedule=" + bru.getEnvVar("scheduleId") + "&start=" + published.day + "&status=free", headers: { Authorization: "Bearer " + bru.getVar("token"), Accept: "application/fhir+json" } });
  const windowStart = new Date(published.start).getTime();
  const windowEnd = new Date(published.end).getTime();
  const hasFreeSlot = status === 200 && entries(body).some((slot) => new Date(slot.start).getTime() >= windowStart && new Date(slot.end).getTime() <= windowEnd);
  if (!hasFreeSlot) await publishWindow(bru, published);
}
function base64Url(value) {
  return Buffer.from(value).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function privateKeyPath(bru) {
  const value = bru.getProcessEnv(bru.getEnvVar("privateKeyEnv"));
  if (!isSet(value)) return null;
  return path.resolve(bru.cwd(), value.replace(/^file:/, ""));
}
function keyThumbprint(privateKeyPem) {
  const { e, n } = crypto.createPublicKey(privateKeyPem).export({ format: "jwk" });
  const canonicalJwk = JSON.stringify({ e, kty: "RSA", n });
  return base64Url(crypto.createHash("sha256").update(canonicalJwk).digest());
}
function clientAssertion({ clientId, audience, keyPath }) {
  const now = nowSeconds();
  const privateKeyPem = fs.readFileSync(keyPath, "utf8");
  const header = { alg: "RS256", typ: "JWT", kid: keyThumbprint(privateKeyPem) };
  const claims = { iss: clientId, sub: clientId, aud: audience, jti: crypto.randomUUID(), iat: now, exp: now + 60 };
  const signingInput = base64Url(JSON.stringify(header)) + "." + base64Url(JSON.stringify(claims));
  const signature = crypto.sign("RSA-SHA256", Buffer.from(signingInput), privateKeyPem);
  return signingInput + "." + base64Url(signature);
}
function tokenRequestFields(bru, keyPath) {
  const clientId = bru.getEnvVar("clientId");
  const tokenUrl = bru.getEnvVar("tokenUrl");
  return { grant_type: "client_credentials", client_id: clientId, client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer", client_assertion: clientAssertion({ clientId, audience: tokenUrl, keyPath }) };
}
async function sendTokenRequest(bru, fields) {
  const tokenUrl = bru.getEnvVar("tokenUrl");
  try {
    return await send(bru, { method: "POST", url: tokenUrl, headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, data: new URLSearchParams(fields).toString() });
  } catch (e) {
    throw new Error("The server does not answer at " + tokenUrl + ". Run again.");
  }
}
async function partnerToken(bru) {
  const keyPath = privateKeyPath(bru);
  if (!keyPath) {
    throw new Error(bru.getEnvVar("privateKeyEnv") + " is not set in .env next to the collection; copy .env.example to .env and set the path of the application's private key.");
  }
  const cacheKey = [bru.getEnvName(), bru.getEnvVar("tokenUrl"), bru.getEnvVar("clientId")].join("|");
  const isCached = bru.getVar("accessToken") && bru.getVar("accessTokenFor") === cacheKey && Number(bru.getVar("accessTokenExp")) - TOKEN_MARGIN_SECONDS > nowSeconds();
  if (isCached) return bru.getVar("accessToken");
  const { status, body } = await sendTokenRequest(bru, tokenRequestFields(bru, keyPath));
  const token = typeof body === "string" ? JSON.parse(body || "{}") : body;
  if (!token.access_token) {
    throw new Error("[TOKEN][FETCH] refused status=" + status + " error=" + (token.error || "") + " description=" + (token.error_description || ""));
  }
  bru.setVar("accessToken", token.access_token);
  bru.setVar("accessTokenExp", nowSeconds() + Number(token.expires_in || 300));
  bru.setVar("accessTokenFor", cacheKey);
  console.log("[TOKEN][FETCH] new token expiresIn=" + (token.expires_in || 300));
  return token.access_token;
}
function forgetPartnerToken(bru) {
  bru.setVar("accessToken", "");
  bru.setVar("accessTokenExp", "0");
}
function bookingReferenceOf(appointment) {
  const identifier = ((appointment || {}).identifier || []).find((item) => item.system === "urn:esm:booking-reference");
  return identifier ? identifier.value : void 0;
}
function parameterValue(parameters, name) {
  const parameter = ((parameters || {}).parameter || []).find((item) => item.name === name);
  if (!parameter) return void 0;
  return parameter.valueString || parameter.valueInstant || parameter.valueDateTime;
}
function entries(bundle) {
  return ((bundle || {}).entry || []).map((entry) => entry.resource).filter(Boolean);
}
function linkOf(bundle, relation) {
  const link = ((bundle || {}).link || []).find((item) => item.relation === relation);
  return link ? link.url : void 0;
}
function extensionValue(element, url) {
  const extension = ((element || {}).extension || []).find((item) => item.url === url);
  return extension ? extension.valueString : void 0;
}
function intervalOn(day, from, minutes) {
  const offset = offsetOf(day);
  const [hours, mins] = from.split(":").map(Number);
  const endMinutes = hours * 60 + mins + minutes;
  const end = String(Math.floor(endMinutes / 60)).padStart(2, "0") + ":" + String(endMinutes % 60).padStart(2, "0");
  return { start: day + "T" + from + ":00" + offset, end: day + "T" + end + ":00" + offset };
}
function daysAgo(days) {
  const day = new Date();
  day.setUTCDate(day.getUTCDate() - days);
  return day.toISOString().substring(0, 10);
}
function recentWeekday() {
  const day = new Date();
  do {
    day.setUTCDate(day.getUTCDate() - 1);
  } while (day.getUTCDay() === 0 || day.getUTCDay() === 6);
  return day.toISOString().substring(0, 10);
}
function informativeEntry(bru, reference, interval) {
  return { request: { method: "POST", url: "Appointment" }, resource: { resourceType: "Appointment", status: "booked", identifier: [{ system: "urn:esm:booking-reference", value: reference }], serviceType: [{ text: bru.getEnvVar("informativeServiceName") }], start: interval.start, end: interval.end, participant: [{ actor: { reference: "Practitioner/" + bru.getEnvVar("informativePractitionerId") }, status: "accepted" }, { actor: { reference: "Location/" + bru.getEnvVar("informativeLocationId") }, status: "accepted" }, { actor: { identifier: { system: "urn:esm:patient-cid", value: bru.getEnvVar("patientCid") } }, status: "accepted" }] } };
}
async function reportInformative(bru, batchEntries) {
  const { status, body } = await send(bru, { method: "POST", url: bru.getEnvVar("api") + "/Appointment/$informative", headers: { Authorization: "Bearer " + bru.getVar("token"), Accept: "application/fhir+json", "Content-Type": "application/fhir+json", "Idempotency-Key": newIdempotencyKey() }, data: JSON.stringify({ resourceType: "Bundle", type: "batch", entry: batchEntries }) });
  if (status !== 200) {
    throw new Error("Reporting the informative batch failed status=" + status + " code=" + errorCodeOf(body));
  }
  return body;
}
function entryResult(entry) {
  const response = (entry || {}).response || {};
  const status = String(response.status || "").split(" ")[0];
  const code = errorCodeOf(response.outcome || {});
  return code ? status + " " + code : status;
}
module.exports = { read, errorCodeOf, publishedErrorCodes, send, isSet, skipUnless, isoSeconds, newIdempotencyKey, slotKey, checkSlotKeyVector, newLocalBookingReference, testWindow, windowBody, publishWindow, publishWindowIfMissing, clientAssertion, tokenRequestFields, privateKeyPath, partnerToken, forgetPartnerToken, bookingReferenceOf, parameterValue, entries, linkOf, extensionValue, intervalOn, daysAgo, recentWeekday, informativeEntry, reportInformative, entryResult, testDay };
