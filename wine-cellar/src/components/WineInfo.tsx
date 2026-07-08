interface WineInfoProps {
	name: string;
	color: string;
	subtype: string;
	producer: string;
	region: string;
}

export default function WineInfo({ name, color, subtype, producer, region }: WineInfoProps) {
	return (
		<tr className="wine-row">
			<td>{name}</td>
			<td>{color}</td>
			<td>{subtype}</td>
			<td>{producer}</td>
			<td>{region}</td>
		</tr>
	);
}
