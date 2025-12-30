export default async function HiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <div>Hi Page {id}</div>;
}