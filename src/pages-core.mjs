import { icon, button, arrowLink, outLink, EMAIL } from './parts.mjs';

// Regional markers only. Gold marks a team base; teal marks a region named in a published client endorsement.
// left/top are percentages of the map image.
const MARKERS = [
  { id: 'latam', label: 'Latin America', kind: 'proof', left: 28, top: 66, title: 'Latin America', text: 'Named in a published endorsement from Gratia’s CTO as a place where we delivered quality candidates.' },
  { id: 'africa', label: 'Africa', kind: 'proof', left: 49.5, top: 43, title: 'Africa', text: 'Named in the same Gratia endorsement as a place where we delivered quality candidates.' },
  { id: 'kenya', label: 'Kenya', kind: 'base', left: 63, top: 61, title: 'Kenya', text: 'A team base, in Nairobi. It shows where we work from.' },
  { id: 'usa', label: 'United States', kind: 'base', left: 18, top: 27, title: 'United States', text: 'Our second team base. It shows where we work from.' },
];

const map = `<div class="map-block">
<div class="map">
<img src="/images/map-dots.svg" alt="" width="1250" height="564">
${MARKERS.map((m, i) => `<button type="button" class="marker marker-${m.kind}" style="left:${m.left}%;top:${m.top}%" aria-pressed="${i === 0}" aria-controls="ev-${m.id}" data-marker="${m.id}"><span class="dot" aria-hidden="true"></span>${m.label}</button>`).join('\n')}
</div>
<p class="map-key"><span><i class="dot base"></i>Team base</span><span><i class="dot proof"></i>Client endorsement</span></p>
<div class="evidence" aria-live="polite">
${MARKERS.map((m) => `<div class="evidence-item" id="ev-${m.id}" data-evidence="${m.id}">${icon('pin', 20)}<div><h2>${m.title}</h2><p>${m.text}</p></div></div>`).join('\n')}
</div>
</div>`;

const home = `<section class="hero"><div class="shell hero-grid">
<div class="hero-copy">
<p class="eyebrow">International recruitment</p>
<h1>Hire across markets. Work with one team.</h1>
<p class="lead">For employers hiring beyond one country. One team takes your role from brief to offer.</p>
<div class="actions">${button('/contact/', 'Discuss a hire', 'gold')}${arrowLink('/hire-talent/', 'How a search works')}</div>
</div>
${map}
</div></section>

<section class="section"><div class="shell split">
<div><p class="eyebrow">Client proof</p><h2>Hiring support that lasted years.</h2></div>
<figure class="proof-card">
<blockquote>“Njenga has been a key hiring partner for Gratia over the past few years, helping us execute high-volume recruiting in a demanding global market.”</blockquote>
<figcaption><span class="avatar" aria-hidden="true">NP</span><span><strong>Norbert Pap</strong><span>CTO, Gratia</span></span></figcaption>
HOME_PROOF_LINK
</figure>
</div></section>

<section class="section section-soft"><div class="shell">
<div class="heading"><h2>Who we help</h2></div>
<div class="rows">
<div class="row">${icon('users', 24)}<h3>Growing teams</h3><p>Several hires to make, and little time to read every application.</p></div>
<div class="row">${icon('globe', 24)}<h3>New markets</h3><p>A role based somewhere your own network does not reach yet.</p></div>
<div class="row">${icon('briefcase', 24)}<h3>Key appointments</h3><p>A senior or specialist role that needs a discreet, direct approach.</p></div>
</div>
</div></section>

<section class="cta"><div class="shell cta-inner">
<div><h2>Have a role to fill?</h2><p>Send us the role, the market and the timing.</p></div>
${button('/contact/', 'Discuss a hire', 'gold')}
</div></section>`;

const hire = `<section class="page-head"><div class="shell">
<p class="eyebrow">Hire talent</p>
<h1>Tell us the role. We run the search.</h1>
<p class="lead">Single vacancies, repeat hiring and senior appointments.</p>
</div></section>

<section class="section"><div class="shell">
<div class="heading"><h2>Roles we fill</h2></div>
<div class="cards">
<article class="card">${icon('briefcase', 24)}<h3>Specialist roles</h3><p>A professional or technical vacancy where advertising alone falls short.</p></article>
<article class="card">${icon('users', 24)}<h3>Volume hiring</h3><p>Several people for a growing team, screened against one agreed brief.</p></article>
<article class="card">${icon('globe', 24)}<h3>Senior leadership</h3><p>Executive appointments, approached directly and handled in confidence.</p></article>
</div>
</div></section>

<section class="section section-soft"><div class="shell split">
<div><h2>How a search works</h2><p>One team stays with you through all four stages.</p></div>
<ol class="steps">
<li><span class="num" aria-hidden="true">1</span><div><h3>Brief</h3><p>We agree the role, the market, the pay range and what success looks like. We add a salary benchmark where it helps.</p></div></li>
<li><span class="num" aria-hidden="true">2</span><div><h3>Search</h3><p>We approach people directly and place targeted job adverts where they will work.</p></div></li>
<li><span class="num" aria-hidden="true">3</span><div><h3>Shortlist</h3><p>We screen and interview, then send you a short list with our notes on each person.</p></div></li>
<li><span class="num" aria-hidden="true">4</span><div><h3>Offer</h3><p>We arrange interviews, support the offer and stay close through onboarding.</p></div></li>
</ol>
</div></section>

<section class="cta"><div class="shell cta-inner">
<div><h2>Start with a short brief.</h2><p>Four fields. You can add the detail later.</p></div>
${button('/contact/', 'Share a hiring brief', 'gold')}
</div></section>`;

const contact = `<section class="section"><div class="shell contact-grid">
<div>
<p class="eyebrow">Contact</p>
<h1>Tell us who you need to hire.</h1>
<p class="lead">For employers. A few lines are enough to start.</p>
<p class="contact-line">${icon('mail')}<a href="mailto:${EMAIL}?subject=Hiring%20enquiry" data-contact="email">${EMAIL}</a></p>
<div class="aside">
<h2>Not hiring?</h2>
<p>Job seekers can get support from Pipit Career Services.</p>
<p>${outLink('https://goldenpipitcareers.com/', 'Pipit Career Services')}</p>
<p>Business software is a separate company.</p>
<p>${outLink('https://goldenpipitsolutions.com/', 'Golden Pipit Solutions')}</p>
</div>
</div>
<div class="form-card">
<form name="employer-enquiry" method="POST" action="/thanks/" data-netlify="true" netlify-honeypot="website">
<input type="hidden" name="form-name" value="employer-enquiry">
<p class="hp"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
<div class="field"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required maxlength="100"></div>
<div class="field"><label for="email">Work email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="150"></div>
<div class="field"><label for="company">Company</label><input id="company" name="company" autocomplete="organization" required maxlength="120"></div>
<div class="field"><label for="need">Hiring need</label><textarea id="need" name="need" rows="5" required maxlength="2000" aria-describedby="need-hint"></textarea><p class="hint" id="need-hint">Role, location and timing.</p></div>
<button class="button button-primary" type="submit">Send enquiry</button>
<p class="hint">We use these details to reply to your enquiry.</p>
<p class="form-error" role="alert" hidden>That did not send. <a href="mailto:${EMAIL}?subject=Hiring%20enquiry" data-contact="email">Email us instead</a></p>
</form>
<div class="form-done" role="status" tabindex="-1" hidden>${icon('check', 24)}<h2>Enquiry received.</h2><p>We will reply to your work email.</p></div>
</div>
</div></section>`;

const thanks = `<section class="page-head"><div class="shell">
<h1>Enquiry received.</h1>
<p class="lead">We will reply to your work email.</p>
<p>${arrowLink('/', 'Back to the home page')}</p>
</div></section>`;

const missing = `<section class="page-head"><div class="shell">
<h1>Page not found.</h1>
<p class="lead">The page may have moved.</p>
<p>${arrowLink('/', 'Back to the home page')}</p>
</div></section>`;

export default [
  { path: '/', file: 'index.html', title: 'International recruitment for employers | Golden Pipit Recruiting', description: 'Hire across markets and work with one team. Golden Pipit Recruiting supports employers from brief to offer, with bases in Kenya and the United States.', body: home.replace('HOME_PROOF_LINK', arrowLink('/client-results/', 'Read the Gratia case')) },
  { path: '/hire-talent/', file: 'hire-talent/index.html', title: 'Hire talent: how our search works | Golden Pipit Recruiting', description: 'Specialist roles, volume hiring and senior appointments. See how a Golden Pipit search runs from brief to offer.', body: hire },
  { path: '/contact/', file: 'contact/index.html', title: 'Discuss a hire | Contact Golden Pipit Recruiting', description: 'Tell Golden Pipit Recruiting who you need to hire. Send a short employer enquiry or email the team.', body: contact },
  { path: '/thanks/', file: 'thanks/index.html', index: false, title: 'Enquiry received | Golden Pipit Recruiting', description: 'Your enquiry has been received.', body: thanks },
  { path: '/404.html', file: '404.html', index: false, title: 'Page not found | Golden Pipit Recruiting', description: 'Page not found.', body: missing },
];
