import { AvaliacaoProva } from "@/components/avaliacoes/prova";

export const metadata = { title: "Ver como membro" };

export default async function AdminAvaliacaoPreviaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AvaliacaoProva key={id} id={id} previa />;
}
