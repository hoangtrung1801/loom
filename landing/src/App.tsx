import { useState } from 'react';

const REPO = 'https://github.com/hoangtrung1801/loom';
const RELEASES = `${REPO}/releases/latest`;
const ANYTYPE = 'https://github.com/anyproto/anytype-ts';
const ANYSYNC = 'https://github.com/anyproto/any-sync';

const PRINCIPLES = [
	{
		n: '01',
		title: 'Local-first',
		text: 'Your data lives on your device and works offline. Sync between devices is optional, peer-to-peer, and runs on any-sync.',
	},
	{
		n: '02',
		title: 'Private by design',
		text: 'Zero-knowledge, end-to-end encryption from any-sync: the network carries your data without being able to read it.',
	},
	{
		n: '03',
		title: 'Yours to shape',
		text: 'Compose pages from blocks and define your own data model: types, relations, tables, kanban boards and calendars.',
	},
];

const CLI = `# download loom-<os>-<arch>.tar.gz from the latest release, then:
tar -xzf loom-darwin-arm64.tar.gz

loom auth                 # pair with the running app and save an API key
loom spaces               # list spaces
loom find --space <spaceId> --query "meeting notes"
loom mcp                  # serve the tools over MCP (stdio) for AI agents
loom skill install        # install the Loom skill for Claude Code / Codex`;

const VERBS = [
	{ cmd: 'loom auth', text: 'Pair with the running desktop app and save an API key.' },
	{ cmd: 'loom mcp', text: 'Serve the same tools to AI agents over MCP (stdio).' },
	{ cmd: 'loom skill install', text: 'Install the Loom skill for Claude Code or Codex.' },
	{ cmd: 'loom serve', text: 'Run headless: the middleware without the app, syncing through any-sync, with optional scheduled Markdown backups to git.' },
];

const ARCHIVES = [
	{ os: 'macOS', files: [ 'loom-darwin-arm64.tar.gz', 'loom-darwin-amd64.tar.gz' ] },
	{ os: 'Linux', files: [ 'loom-linux-amd64.tar.gz', 'loom-linux-arm64.tar.gz' ] },
	{ os: 'Windows', files: [ 'loom-windows-amd64.zip' ] },
];

const Mark = () => (
	<svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
		<rect width="32" height="32" rx="8" />
		<path d="M9 8v16h14" />
	</svg>
);

// The hero picture: warp threads (vertical) and weft threads (horizontal) woven together,
// with an object card made of real block kinds floating on top.
const Weave = () => {
	const warps = Array.from({ length: 14 }, (_, i) => 20 + i * 40);
	const wefts = Array.from({ length: 11 }, (_, i) => 20 + i * 40);

	return (
		<svg className="weave" viewBox="0 0 560 440" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
			<g className="warp">
				{warps.map((x, i) => <line key={x} x1={x} y1={0} x2={x} y2={440} style={{ animationDelay: `${i * 40}ms` }} />)}
			</g>
			<g className="weft">
				{wefts.map((y, j) => (
					<path
						key={y}
						d={warps.reduce((d, x, i) => `${d} Q ${x} ${y + (((i + j) % 2) ? 5 : -5)} ${x + 20} ${y}`, `M 0 ${y}`)}
						style={{ animationDelay: `${300 + j * 60}ms` }}
					/>
				))}
			</g>
			<path className="accent-thread" d="M 0 180 C 140 180 180 100 300 140 S 470 260 560 220" />
		</svg>
	);
};

const ObjectCard = () => (
	<div className="obj" aria-hidden="true">
		<div className="obj-head">
			<span className="obj-type">Task</span>
			<span className="obj-dots"><i /><i /><i /></span>
		</div>
		<div className="obj-title">Draft the spring reading list</div>
		<dl className="obj-rels">
			<div><dt>Status</dt><dd><span className="chip warm">In progress</span></dd></div>
			<div><dt>Project</dt><dd><span className="chip">Library</span></dd></div>
			<div><dt>Due</dt><dd>Friday</dd></div>
		</dl>
		<ul className="obj-blocks">
			<li className="blk-check done">Collect suggestions</li>
			<li className="blk-check">Pick three novels</li>
			<li className="blk-text"><span /><span /></li>
		</ul>
	</div>
);

const Board = () => (
	<div className="board" aria-hidden="true">
		{[
			{ name: 'To do', cards: [ 'Plan trip', 'Read paper' ] },
			{ name: 'In progress', cards: [ 'Reading list' ] },
			{ name: 'Done', cards: [ 'Weekly review', 'Inbox zero' ] },
		].map(col => (
			<div className="col" key={col.name}>
				<div className="col-name">{col.name}</div>
				{col.cards.map(c => <div className="card" key={c}>{c}</div>)}
			</div>
		))}
	</div>
);

const Schema = () => (
	<div className="schema" aria-hidden="true">
		<div className="schema-type">
			<span className="glyph">T</span> Task
		</div>
		<ul>
			<li><span>Status</span><em>select</em></li>
			<li><span>Due</span><em>date</em></li>
			<li><span>Project</span><em>object</em></li>
			<li><span>Done</span><em>checkbox</em></li>
		</ul>
	</div>
);

const CopyButton = ({ text }: { text: string }) => {
	const [ copied, setCopied ] = useState(false);

	const onClick = () => {
		navigator.clipboard?.writeText(text).then(() => {
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1600);
		}).catch(() => {});
	};

	return (
		<button type="button" className="copy" onClick={onClick}>
			<span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
		</button>
	);
};

export const App = () => (
	<>
		<a className="skip" href="#main">Skip to content</a>

		<header className="nav">
			<a className="brand" href="/" aria-label="Loom home"><Mark /> Loom</a>
			<nav aria-label="Primary">
				<a href="#principles">Why Loom</a>
				<a href="#model">Blocks &amp; types</a>
				<a href="#cli">CLI</a>
				<a href={REPO}>GitHub</a>
			</nav>
			<a className="btn small primary" href={RELEASES}>Download</a>
		</header>

		<main id="main">
			<section className="hero" aria-labelledby="hero-title">
				<div className="hero-copy">
					<p className="eyebrow">Local-first knowledge base · macOS, Windows, Linux</p>
					<h1 id="hero-title">
						Notes, tasks and pages,{' '}<br />
						<em>woven</em> on your own machine.
					</h1>
					<p className="lead">
						Loom keeps your knowledge on your device, encrypts what it syncs, and lets you shape your own data model.
						A <code>loom</code> command line tool and an MCP server bring the same tools to your terminal and to AI agents.
					</p>
					<div className="actions">
						<a className="btn primary" href={RELEASES}>
							Download Loom
							<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9m0 0L4.5 7.5M8 11l3.5-3.5M3 14h10" /></svg>
						</a>
						<a className="btn ghost" href={REPO}>View on GitHub</a>
					</div>
					<p className="fork">
						A fork of <a href={ANYTYPE}>Anytype</a>, keeping its data model and the <a href={ANYSYNC}>any-sync</a> network.
					</p>
				</div>
				<div className="hero-art">
					<Weave />
					<ObjectCard />
					<div className="term-chip" aria-hidden="true"><span>$</span> loom find --query "reading"</div>
				</div>
			</section>

			<section id="principles" className="principles" aria-labelledby="principles-title">
				<h2 id="principles-title" className="section-label">Three threads</h2>
				<ol>
					{PRINCIPLES.map(p => (
						<li key={p.n}>
							<span className="num">{p.n}</span>
							<h3>{p.title}</h3>
							<p>{p.text}</p>
						</li>
					))}
				</ol>
			</section>

			<section id="model" className="model" aria-labelledby="model-title">
				<div className="model-copy">
					<p className="section-label">Blocks &amp; types</p>
					<h2 id="model-title">Define the shape.{' '}<br />Then see it any way you like.</h2>
					<p>
						Everything in Loom is an object built from blocks: text, checklists, databases and more. Give objects a type,
						add the relations you care about, and view the same set as a table, a kanban board or a calendar.
					</p>
					<p className="muted">Create pages, tasks, wikis, journals, and the structure that ties them together.</p>
				</div>
				<div className="model-art">
					<Schema />
					<svg className="model-link" viewBox="0 0 60 40" aria-hidden="true"><path d="M2 20 C 20 20 40 20 58 20" /></svg>
					<Board />
				</div>
			</section>

			<section id="cli" className="cli" aria-labelledby="cli-title">
				<div className="cli-head">
					<p className="section-label">For terminals and agents</p>
					<h2 id="cli-title">The <code>loom</code> CLI</h2>
					<p>
						A single binary with task-shaped verbs over the local API. It talks to a running Loom API: the desktop app, or{' '}
						<code>loom serve</code> on a server.
					</p>
				</div>

				<div className="terminal">
					<div className="terminal-bar">
						<span className="lights" aria-hidden="true"><i /><i /><i /></span>
						<span className="terminal-title">shell</span>
						<CopyButton text={CLI} />
					</div>
					<pre tabIndex={0} aria-label="CLI install and usage example"><code>{CLI.split('\n').map((line, i) => {
						const hash = line.indexOf('#');
						const cmd = (hash >= 0) ? line.slice(0, hash) : line;
						const comment = (hash >= 0) ? line.slice(hash) : '';
						return (
							<span key={i} className="ln">
								{cmd && <span className="cmd">{cmd}</span>}
								{comment && <span className="cmt">{comment}</span>}
								{'\n'}
							</span>
						);
					})}</code></pre>
				</div>

				<ul className="verbs">
					{VERBS.map(v => (
						<li key={v.cmd}>
							<code>{v.cmd}</code>
							<p>{v.text}</p>
						</li>
					))}
				</ul>

				<p className="muted small">
					Run <code>loom</code> with no arguments for the full list of verbs and flags. See the{' '}
					<a href={`${REPO}#-the-loom-cli`}>README</a> for details.
				</p>
			</section>

			<section id="download" className="get" aria-labelledby="get-title">
				<div className="get-copy">
					<h2 id="get-title">Get Loom</h2>
					<p>The desktop app and the <code>loom</code> CLI are published together in each GitHub release.</p>
					<div className="actions">
						<a className="btn primary" href={RELEASES}>Download the latest release</a>
					</div>
					<p className="note">
						<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" /><path d="M8 7v4M8 5v.01" /></svg>
						Builds are currently unsigned, so your OS may ask you to confirm before opening them.
					</p>
				</div>
				<div className="archives">
					<p className="archives-title">CLI archives</p>
					<dl>
						{ARCHIVES.map(a => (
							<div key={a.os}>
								<dt>{a.os}</dt>
								{a.files.map(f => <dd key={f}><code>{f}</code></dd>)}
							</div>
						))}
					</dl>
					<p className="muted small">Each archive has a <code>.sha256</code> file next to it.</p>
				</div>
			</section>
		</main>

		<footer className="foot">
			<span className="brand"><Mark /> Loom</span>
			<span>Source available under the Any Source Available License 1.0.</span>
			<a href={REPO}>GitHub</a>
		</footer>
	</>
);
