import { BoardWorkspace } from "@/components/board/BoardWorkspace";

export default function SharedBoardPage({ params }: { params: { token: string } }) {
  return <BoardWorkspace shareToken={params.token} readOnly />;
}
