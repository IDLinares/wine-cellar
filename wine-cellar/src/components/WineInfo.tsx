import { useNavigate } from 'react-router-dom';

interface WineInfoProps {
	id: number;
	name: string;
	color: string;
	subtype: string;
	producer: string;
	region: string;
}

export default function WineInfo({ id, name, color, subtype, producer, region }: WineInfoProps) {
	const navigate = useNavigate();
	return (
		<tr className="wine-row" onClick={() => navigate(`/wineDetails/${id}`)} style={{ cursor: 'pointer' }}>
			<td>{name}</td>
			<td>{color}</td>
			<td>{subtype}</td>
			<td>{producer}</td>
			<td>{region}</td>
		</tr>
	);
}
