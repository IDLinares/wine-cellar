interface DisplayCardProps {
	title: string;
	stat: number | string;
}

export default function DisplayCard({ title, stat }: DisplayCardProps) {
	return (
		<div className="display-card">
			<h2>{title}</h2>
			<h3>{stat}</h3>
		</div>
	);
}
