import { AvaliacaoDetalhe } from "@/components/avaliacoes/detalhe";

export const metadata = { title: "Avaliação" };

export default async function AdminAvaliacaoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AvaliacaoDetalhe key={id} id={id} />;
}
