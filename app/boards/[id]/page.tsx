import { BoardWorkspace } from "@/components/board/BoardWorkspace";

export default function BoardPage({ params }: { params: { id: string } }) {
  return <BoardWorkspace boardId={params.id} />;
}
