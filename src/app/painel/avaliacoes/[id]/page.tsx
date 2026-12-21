import { AvaliacaoProva } from "@/components/avaliacoes/prova";

export const metadata = { title: "Avaliação" };

export default async function PainelAvaliacaoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AvaliacaoProva key={id} id={id} />;
}
