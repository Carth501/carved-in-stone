import "./header.css";

function Header() {
	return (
		<header className="site-header">
			<a className="site-header__brand" href="/" aria-label="Carved in Stone home">
				<img
					className="site-header__logo"
					src="/Carved%20In%20Stone%20Logo%20White.png"
					alt="Carved in Stone"
				/>
			</a>
		</header>
	);
}

export default Header;