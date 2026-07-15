import { Link, Outlet } from 'react-router-dom';

export default function Sidebar() {
	return (
		<div className="app-layout">
			<nav className="sidebar">
				<h2>🍷Wine Cellar</h2>
				<Link to="/">Home</Link>
				<Link to="/about">About</Link>
				<Link to="/about">Search</Link>
			</nav>
			<main className="main-content">
				<Outlet />
			</main>
		</div>
	);
}
