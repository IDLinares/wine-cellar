import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import Sidebar from './components/Sidebar';
import DetailView from './routes/DetailView';

createRoot(document.getElementById('root')!).render(
	<BrowserRouter>
		<Routes>
			<Route path="/" element={<Sidebar />}>
				<Route index={true} element={<App />} />
				<Route path="wineDetails/:id" element={<DetailView />} />
				<Route path="about" element={<App />} />
				<Route path="search" element={<App />} />
			</Route>
		</Routes>
	</BrowserRouter>,
);
