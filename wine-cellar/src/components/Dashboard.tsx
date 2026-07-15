import { useState } from 'react';
import WineInfo from './WineInfo';
import type { Wine } from '../App';

interface DashboardProps {
	wineList: Wine[];
}

const ITEMS_PER_PAGE = 20;

export default function Dashboard({ wineList }: DashboardProps) {
	const [searchInput, setSearchInput] = useState('');
	const [currentPage, setCurrentPage] = useState(1);
	const [wineColors, setWineColors] = useState<string[]>([]);
	const [subtypeFilter, setSubtypeFilter] = useState<'sparkling' | 'still' | null>(null);

	const searchItems = (searchValue: string) => {
		setSearchInput(searchValue);
		setCurrentPage(1);
	};

	const toggleColor = (color: string) => {
		setCurrentPage(1);
		setWineColors((prev) => (prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]));
	};
	const toggleSubtype = (value: 'sparkling' | 'still') => {
		setSubtypeFilter((prev) => (prev === value ? null : value));
		setCurrentPage(1);
	};

	const filteredResults = wineList
		.filter((wine) => searchInput.length === 0 || wine.display_name.toLowerCase().includes(searchInput.toLowerCase()))
		.filter((wine) => wineColors.length === 0 || wineColors.includes(wine.color))
		.filter((wine) => subtypeFilter === null || wine.sub_type === subtypeFilter);

	const totalPages = Math.max(1, Math.ceil(filteredResults.length / ITEMS_PER_PAGE));
	const safePage = Math.min(currentPage, totalPages);
	const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
	const pageResults = filteredResults.slice(pageStart, pageStart + ITEMS_PER_PAGE);

	return (
		<div className="dashboard-panel">
			<div className="dashboard-filters">
				<input type="text" placeholder="Search..." onChange={(inputString) => searchItems(inputString.target.value)} />
				<input type="checkbox" id="Red" checked={wineColors.includes('red')} onChange={() => toggleColor('red')} />
				<label htmlFor="Red">Red</label>
				<input type="checkbox" id="White" checked={wineColors.includes('white')} onChange={() => toggleColor('white')} />
				<label htmlFor="White">White</label>
				<input type="checkbox" id="Rose" checked={wineColors.includes('rose')} onChange={() => toggleColor('rose')} />
				<label htmlFor="Rose">Rose</label>
				<div className="subtype-toggle">
					<button type="button" className={subtypeFilter === 'sparkling' ? 'active' : ''} onClick={() => toggleSubtype('sparkling')}>
						Sparkling
					</button>
					<button type="button" className={subtypeFilter === null ? 'active' : ''} onClick={() => setSubtypeFilter(null)}>
						All
					</button>
					<button type="button" className={subtypeFilter === 'still' ? 'active' : ''} onClick={() => toggleSubtype('still')}>
						Still
					</button>
				</div>
			</div>
			<table className="wine-table">
				<thead>
					<tr>
						<th>Name</th>
						<th>Color</th>
						<th>Sub Type</th>
						<th>Producer</th>
						<th>Region</th>
					</tr>
				</thead>
				<tbody>
					{pageResults.map((wine) => (
						<WineInfo
							key={wine.id}
							id={wine.id}
							name={wine.display_name}
							color={wine.color}
							subtype={wine.sub_type}
							producer={wine.producer?.display_name ?? ''}
							region={wine.region?.name ?? ''}
						/>
					))}
				</tbody>
			</table>
			<div className="pagination">
				<button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={safePage === 1}>
					Previous
				</button>
				<span>
					Page {safePage} of {totalPages}
				</span>
				<button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={safePage === totalPages}>
					Next
				</button>
			</div>
		</div>
	);
}
