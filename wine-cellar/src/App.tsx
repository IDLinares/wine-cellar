import { useState, useEffect } from 'react';
import DisplayCard from './components/DisplayCard';
import Dashboard from './components/Dashboard';
import './App.css';

const BASE_URL = import.meta.env.VITE_API_BASE_URL + '/';

interface Producer {
	id: number;
	name: string;
	title: string | null;
	display_name: string;
}

interface Region {
	id: number;
	name: string;
	country: string;
	language: string;
}

export interface Wine {
	id: number;
	display_name: string;
	color: string;
	type: string;
	sub_type: string;
	residual_sugar: number | null;
	producer: Producer;
	region: Region;
}

interface WineListMeta {
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
	from: number;
	to: number;
}

interface WineList {
	data: Wine[];
	meta: WineListMeta;
}

function App() {
	const [wineList, setWineList] = useState<WineList | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchAllWines = async () => {
			try {
				const response = await fetch(BASE_URL + 'wines?page=1500&per_page=100');

				if (!response.ok) {
					throw new Error(`HTTP error! Status: ${response.status}`);
				}

				const data = await response.json();
				setWineList(data);
			} catch (error) {
				console.error('Fetch operation failed:', error);
				setError(error instanceof Error ? error.message : 'Something went wrong');
			}
		};

		fetchAllWines();
	}, []);

	const uniqueRegions = new Set(wineList?.data.map((w) => w.region?.name)).size;
	const uniqueProducers = new Set(wineList?.data.map((w) => w.producer?.display_name)).size;

	return (
		<>
			<header>
				<h1>Wine Cellar</h1>
				<h2>Welcome to the world of wine!</h2>
				{error && <p className="error">{error}</p>}
				<div className="display-card-container">
					<DisplayCard title="Number of Wines" stat={wineList?.data.length || 0} />
					<DisplayCard title="Number of Regions" stat={uniqueRegions} />
					<DisplayCard title="Number of Producers" stat={uniqueProducers} />
				</div>
			</header>
			<main>
				<Dashboard wineList={wineList?.data ?? []} />
			</main>
		</>
	);
}

export default App;
