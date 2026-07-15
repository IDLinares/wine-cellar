import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { Region, Producer } from '../App';
import DisplayCard from './DisplayCard';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';

interface Grape {
	id: number;
	name: string;
}

interface WineDescription {
	text: string;
	text_long: string;
	language: string;
}

interface WinePairing {
	test: string;
	text_long: string;
	language: string;
}

interface WineTastingNotes {
	text: string;
	text_long: string;
	language: string;
}

interface WineDetails {
	id: number;
	display_name: string;
	color: string;
	type: string;
	sub_type: string;
	producer: Producer;
	region: Region;
	grapes: Grape[];
	description: WineDescription;
	pairings: WinePairing;
	tasting_notes: WineTastingNotes;
	flavor_profile: {
		sweetness: number;
		acidity: number;
		tannins: number;
		alcohol: number;
		body: number;
		finish: number;
	};
}

interface DrinkingPeriods {
	id: number;
	wine_id: number;
	language: string;
	from: string;
	to: string;
	statement: string;
	young: string;
	ripe: string;
	storage: string;
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL + '/';

const BAR_COLORS = ['#c084fc', '#60a5fa', '#34d399', '#fb923c', '#f472b6', '#a78bfa'];

function FlavorProfileChart({ data }: { data: WineDetails['flavor_profile'] | undefined }) {
	const chartData = [
		{ name: 'Sweetness', value: data?.sweetness ?? null, fill: BAR_COLORS[0] },
		{ name: 'Acidity', value: data?.acidity ?? null, fill: BAR_COLORS[1] },
		{ name: 'Tannins', value: data?.tannins ?? null, fill: BAR_COLORS[2] },
		{ name: 'Alcohol', value: data?.alcohol ?? null, fill: BAR_COLORS[3] },
		{ name: 'Body', value: data?.body ?? null, fill: BAR_COLORS[4] },
		{ name: 'Finish', value: data?.finish ?? null, fill: BAR_COLORS[5] },
	];

	return (
		<ResponsiveContainer width="100%" height={280}>
			<BarChart data={chartData} margin={{ top: 5, right: 8, left: 0, bottom: 45 }} barCategoryGap="30%">
				<CartesianGrid strokeDasharray="3 3" />
				<XAxis dataKey="name" interval={0} tick={{ angle: -35, textAnchor: 'end', dy: 4 }} />
				<YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} />
				<Tooltip />
				<Bar dataKey="value" radius={[10, 10, 0, 0]} />
			</BarChart>
		</ResponsiveContainer>
	);
}

function MaturationCurveChart({ data }: { data: DrinkingPeriods | null }) {
	const toNum = (v: string | number | null | undefined): number | null => {
		if (v == null) return null;
		const n = Number(v);
		return isNaN(n) ? null : n;
	};

	const start = data ? toNum(data.from) : null;
	const end = data ? toNum(data.to) : null;
	const hasData = start !== null && end !== null && end > start;

	const maxYear = hasData ? Math.round(end! + 5) : 50;

	const chartData = Array.from({ length: maxYear + 1 }, (_, year) => {
		if (!hasData) return { year, quality: null };
		const midpoint = (start! + end!) / 2;
		const halfWidth = Math.max((end! - start!) / 2, 1);
		const a = 35 / (halfWidth * halfWidth);
		const quality = Math.max(0, Math.round(100 - a * Math.pow(year - midpoint, 2)));
		return { year, quality };
	});

	if (!hasData) {
		return (
			<div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5, fontSize: 14 }}>
				No drinking window data available
				{data && ` (from: ${JSON.stringify(data.from)}, to: ${JSON.stringify(data.to)})`}
			</div>
		);
	}

	return (
		<ResponsiveContainer width="100%" height={280}>
			<LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 20 }}>
				<CartesianGrid strokeDasharray="3 3" />
				<XAxis dataKey="year" type="number" domain={[0, maxYear]} label={{ value: 'Years', position: 'insideBottom', offset: -10 }} />
				<YAxis domain={[0, 100]} label={{ value: 'Quality', angle: -90, position: 'insideLeft', offset: 10 }} />
				<Tooltip formatter={(v) => [`${v}`, 'Quality']} labelFormatter={(l) => `Year ${l}`} />
				{start !== null && end !== null && !isNaN(start) && !isNaN(end) && (
					<ReferenceArea
						x1={start}
						x2={end}
						fill="#8884d8"
						fillOpacity={0.15}
						label={{ value: 'Best Drinking Window', position: 'top', fontSize: 12 }}
					/>
				)}
				<Line type="monotone" dataKey="quality" stroke="#8884d8" dot={false} strokeWidth={2} />
			</LineChart>
		</ResponsiveContainer>
	);
}

export default function WineDetail() {
	const [wineDetails, setWineDetails] = useState<WineDetails | null>(null);
	const [drinkingPeriods, setDrinkingPeriods] = useState<DrinkingPeriods | null>(null);

	const { id } = useParams();

	useEffect(() => {
		const controller = new AbortController();
		const { signal } = controller;

		const fetchWineDetails = async () => {
			try {
				const [details, periods] = await Promise.all([
					fetch(BASE_URL + 'wines/' + id, { signal }),
					fetch(BASE_URL + 'drinking-periods/' + id, { signal }),
				]);

				if (!details.ok) {
					throw new Error(`HTTP error! Status: ${details.status}`);
				}

				const wineDetailsJson = await details.json();
				const periodsJson = periods.ok ? await periods.json() : null;

				setWineDetails(wineDetailsJson.data);
				setDrinkingPeriods(periodsJson);
			} catch (error) {
				if ((error as Error).name === 'AbortError') return;
				console.error('Fetch operation failed:', error);
				setWineDetails(null);
				setDrinkingPeriods(null);
			}
		};

		fetchWineDetails();
		return () => controller.abort();
	}, [id]);

	return (
		<div>
			<h1>{wineDetails?.display_name}</h1>
			<div className="display-card-container">
				<DisplayCard title="Producer" stat={wineDetails?.producer?.name ?? 'Not Found'} />
				<DisplayCard title="Region" stat={wineDetails?.region?.name ?? 'Not Found'} />
				<DisplayCard
					title="Color"
					stat={wineDetails?.color ? `${wineDetails!.color.charAt(0).toUpperCase()}${wineDetails!.color.slice(1)}` : 'Not Found'}
				/>
				<DisplayCard
					title="Sub Type"
					stat={wineDetails?.sub_type ? `${wineDetails!.sub_type.charAt(0).toUpperCase()}${wineDetails!.sub_type.slice(1)}` : 'Not Found'}
				/>
			</div>
			<div className="wine-detail-container">
				<p>{drinkingPeriods?.statement ?? 'No wine statement provided'}</p>
				<p>{drinkingPeriods?.ripe ?? 'No ripe statement provided'} </p>
				<p>{drinkingPeriods?.storage ?? 'No storage information provided'}</p>
			</div>
			<div className="chart-card-container">
				<div className="chart-card">
					<h2>Flavor Profile</h2>
					<FlavorProfileChart data={wineDetails?.flavor_profile ?? undefined} />
				</div>
				<div className="chart-card">
					<h2>Maturation Curve</h2>
					<MaturationCurveChart data={drinkingPeriods} />
				</div>
			</div>
		</div>
	);
}
