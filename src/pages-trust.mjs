import { icon, button, outLink } from './parts.mjs';

const quote = (text, initials, name, role) => `<figure class="proof-card">
<blockquote>“${text}”</blockquote>
<figcaption><span class="avatar" aria-hidden="true">${initials}</span><span><strong>${name}</strong><span>${role}</span></span></figcaption>
</figure>`;

const cta = `<section class="cta"><div class="shell cta-inner">
<div><h2>Hiring for something similar?</h2><p>Tell us what you need.</p></div>
${button('/contact/', 'Discuss a hire', 'gold')}
</div></section>`;

// Endorsements are copied word for word from the published Golden Pipit Recruiting site.
const results = `<section class="page-head"><div class="shell">
<p class="eyebrow">Client results</p>
<h1>What clients asked for, and what we can show.</h1>
<p class="lead">Each case separates the need, our work and the evidence.</p>
</div></section>

<section class="section"><div class="shell">
<article class="case" id="gratia">
<h2>Gratia: recruiting across two regions</h2>
<dl class="facts">
<div><dt>The need</dt><dd>High-volume recruiting in a demanding global market.</dd></div>
<div><dt>Our work</dt><dd>A hiring partner over the past few years, recruiting across Latin America and Africa.</dd></div>
<div><dt>The evidence</dt><dd>The endorsement below, from Gratia’s CTO. We publish no hire numbers or role titles.</dd></div>
</dl>
${quote('Njenga has been a key hiring partner for Gratia over the past few years, helping us execute high-volume recruiting in a demanding global market. He’s consistent, organized, and outcome-focused — delivering quality candidates across LATAM and Africa. I’d recommend him to any founder who needs reliable recruiting support.', 'NP', 'Norbert Pap', 'CTO, Gratia')}
<p>${outLink('https://gogratia.com/', 'Visit Gratia')}</p>
</article>
</div></section>

<section class="section section-soft"><div class="shell">
<div class="heading"><h2>More client feedback</h2></div>
<div class="quotes">
${quote('Working with Njenga has been a genuinely positive experience. He acts as an extension of the startups I’ve supported and represents each company in a thoughtful, professional way. Candidates often mention that their conversations with him are informative and welcoming.', 'BK', 'Brandon Kronitz', 'Startup Advisor')}
${quote('Incredibly well organized and communicative. Njenga kept us informed at every stage and delivered candidates who were genuinely well-matched to what we needed. One of the best recruiting experiences I’ve had.', 'IK', 'Ian Krohn', 'Partner, ThirdWay Partners')}
${quote('Njenga brings a rare combination of strategic thinking and genuine follow-through. Our collaboration has been characterised by discretion, professionalism, and a shared commitment to outcomes that go beyond the transactional. Exactly the kind of partner you want in complex, high-stakes work.', 'FW', 'Florence Wanyoike', 'Board Member, Windle')}
</div>
</div></section>
${cta}`;

const about = `<section class="page-head"><div class="shell">
<p class="eyebrow">About</p>
<h1>A small team with bases in Kenya and the United States.</h1>
<p class="lead">The people who take your brief are the people who run your search.</p>
</div></section>

<section class="section"><div class="shell person">
<img src="/images/njenga.jpg" alt="Njenga Koimburi" width="560" height="840">
<div>
<h2>Njenga Koimburi</h2>
<p>Founder and Managing Director, based in Nairobi. Njenga leads our searches and works directly with employers.</p>
<p>Our sourcing experience also reaches Europe and China.</p>
</div>
</div></section>

<section class="section section-soft"><div class="shell split">
<div><h2>What a base means</h2></div>
<div><p>Kenya and the United States are where we work from. A base does not mean we have placed people there, that a client is there, or that we cover every market nearby.</p></div>
</div></section>
<section class="cta"><div class="shell cta-inner">
<div><h2>Work with our team.</h2><p>Send us the role you need to fill.</p></div>
${button('/contact/', 'Discuss a hire', 'gold')}
</div></section>`;

export default [
  { path: '/client-results/', file: 'client-results/index.html', title: 'Client results and endorsements | Golden Pipit Recruiting', description: 'What clients needed, what Golden Pipit Recruiting did and what is verified, starting with high-volume recruiting for Gratia.', body: results },
  { path: '/about/', file: 'about/index.html', title: 'About our team in Kenya and the US | Golden Pipit Recruiting', description: 'A small recruiting team led by Njenga Koimburi, with bases in Kenya and the United States.', body: about },
];
