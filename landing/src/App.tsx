const REPO = 'https://github.com/hoangtrung1801/loom';
const RELEASES = `${REPO}/releases/latest`;

const FEATURES = [
	{ title: 'Local-first', text: 'Your data lives on your device and works offline. Syncing between devices is optional and goes through any-sync.' },
	{ title: 'Private by design', text: 'Sync is end-to-end encrypted with any-sync, so the servers only carry data they cannot read.' },
	{ title: 'Blocks and types', text: 'Compose pages from blocks, and define your own types, relations, tables, kanban boards and calendars.' },
	{ title: 'A real CLI', text: 'The loom command line tool offers task-shaped verbs over the local API, for terminals and scripts.' },
	{ title: 'Built for AI agents', text: 'loom mcp serves the same tools to AI agents over MCP (stdio).' },
	{ title: 'Headless mode', text: 'loom serve runs the middleware without the app and syncs through any-sync.' },
];

const CLI = `# download loom-<os>-<arch>.tar.gz from the latest release, then:
tar -xzf loom-darwin-arm64.tar.gz

loom auth                 # pair with the running app and save an API key
loom spaces               # list spaces
loom find --space <spaceId> --query "meeting notes"
loom mcp                  # serve the tools over MCP (stdio) for AI agents
loom skill install        # install the Loom skill for Claude Code / Codex`;

export const App = () => (
	<>
		<header className="nav">
			<a className="brand" href="/">Loom</a>
			<nav>
				<a href="#features">Features</a>
				<a href="#cli">CLI</a>
				<a href={REPO}>GitHub</a>
			</nav>
		</header>

		<main>
			<section className="hero">
				<h1>Notes, tasks and pages that stay yours.</h1>
				<p className="lead">
					Loom is a local-first knowledge base for macOS, Windows and Linux, with a <code>loom</code> command
					line tool. It is a fork of <a href="https://github.com/anyproto/anytype-ts">Anytype</a>.
				</p>
				<div className="actions">
					<a className="btn primary" href={RELEASES}>Download</a>
					<a className="btn" href={REPO}>View on GitHub</a>
				</div>
			</section>

			<section id="features">
				<h2>What you get</h2>
				<div className="grid">
					{FEATURES.map(f => (
						<article key={f.title} className="card">
							<h3>{f.title}</h3>
							<p>{f.text}</p>
						</article>
					))}
				</div>
			</section>

			<section id="cli">
				<h2>The loom CLI</h2>
				<p>
					<code>loom</code> is a single binary. It talks to a running Loom API: the desktop app, or <code>loom serve</code> on a
					server. Each release publishes archives named <code>loom-&lt;os&gt;-&lt;arch&gt;.tar.gz</code> (Windows: <code>loom-windows-amd64.zip</code>).
				</p>
				<pre><code>{CLI}</code></pre>
				<p>
					Run <code>loom</code> with no arguments for the full list of verbs. See the{' '}
					<a href={`${REPO}#-the-loom-cli`}>README</a> for details.
				</p>
			</section>

			<section className="cta">
				<h2>Get Loom</h2>
				<div className="actions">
					<a className="btn primary" href={RELEASES}>Download the latest release</a>
				</div>
				<p className="note">Builds are currently unsigned, so your OS may ask you to confirm before opening them.</p>
			</section>
		</main>

		<footer>
			<span>Loom is source available under the Any Source Available License 1.0.</span>
			<a href={REPO}>GitHub</a>
		</footer>
	</>
);
