"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  MessageCircle,
  Plus,
  Send,
  Share2,
  Swords,
  Users,
} from "lucide-react";
import { StudyGroupRoom, StudyNotebook } from "@/types/luminote";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { uid } from "@/lib/utils";

interface StudySpacePanelProps {
  rooms: StudyGroupRoom[];
  notebooks: StudyNotebook[];
  activeNotebook: StudyNotebook;
  onSaveRooms: (rooms: StudyGroupRoom[]) => void;
  onStartGroupQuiz: (notebookId?: string) => void;
}

export function StudySpacePanel({
  rooms,
  notebooks,
  activeNotebook,
  onSaveRooms,
  onStartGroupQuiz,
}: StudySpacePanelProps) {
  const { notify } = useToast();
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.id || "");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [selectedShareNbId, setSelectedShareNbId] = useState(activeNotebook.id);
  const [chatText, setChatText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeRoom =
    rooms.find((r) => r.id === selectedRoomId) || rooms[0] || null;

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const sharedNb = notebooks.find((n) => n.id === selectedShareNbId);
    const room: StudyGroupRoom = {
      id: uid("room"),
      name: newName.trim(),
      subject: newSubject.trim() || "Nhóm tự học",
      inviteCode: `LUMI-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      sharedNotebookId: sharedNb?.id,
      sharedNotebookTitle: sharedNb?.title,
      members: [{ name: "Nguyễn Khánh Nhi (Bạn)", role: "Trưởng nhóm", xp: 940 }],
      messages: [
        {
          id: uid("rm"),
          author: "Hệ thống LumiNote",
          text: `Đã tạo nhóm học và chia sẻ bộ học liệu "${sharedNb?.title || activeNotebook.title}".`,
          createdAt: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    const next = [room, ...rooms];
    onSaveRooms(next);
    setSelectedRoomId(room.id);
    setNewName("");
    setNewSubject("");
    setCreating(false);
    notify({
      type: "success",
      title: "Đã tạo nhóm học mới",
      description: `Mã mời bạn bè: ${room.inviteCode}`,
    });
  };

  const handleShareActiveNotebook = () => {
    if (!activeRoom) return;
    const next = rooms.map((r) =>
      r.id === activeRoom.id
        ? {
            ...r,
            sharedNotebookId: activeNotebook.id,
            sharedNotebookTitle: activeNotebook.title,
            messages: [
              ...r.messages,
              {
                id: uid("rm"),
                author: "Nguyễn Khánh Nhi",
                text: `Mình vừa chia sẻ học liệu "${activeNotebook.title}" (${activeNotebook.quiz.length} câu Quiz, ${activeNotebook.flashcards.length} thẻ FSRS) vào nhóm!`,
                createdAt: new Date().toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ],
          }
        : r
    );
    onSaveRooms(next);
    notify({
      type: "success",
      title: "Đã chia sẻ học liệu vào nhóm",
      description: activeNotebook.title,
    });
  };

  const handleSendRoomMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !chatText.trim()) return;
    const next = rooms.map((r) =>
      r.id === activeRoom.id
        ? {
            ...r,
            messages: [
              ...r.messages,
              {
                id: uid("rm"),
                author: "Nguyễn Khánh Nhi",
                text: chatText.trim(),
                createdAt: new Date().toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ],
          }
        : r
    );
    onSaveRooms(next);
    setChatText("");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="lumi-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-[#F4F0FF] text-[#6C55C7] border border-[#DDD4FA] flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-extrabold text-[#25233A]">
              Study Space — Không gian học nhóm &amp; Chia sẻ học liệu
            </h2>
            <p className="text-xs text-[#6E6A89]">
              Tạo phòng học nhóm, chia sẻ đề cương/flashcard và cùng nhau luyện Quiz thi đua tích điểm
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setCreating((v) => !v)}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          {creating ? "Đóng biểu mẫu" : "Tạo nhóm học mới"}
        </Button>
      </div>

      {/* Create Room Form */}
      {creating && (
        <form
          onSubmit={handleCreateRoom}
          className="lumi-card p-6 space-y-4 lumi-subtab-panel"
        >
          <h3 className="font-heading text-sm font-bold text-[#25233A]">
            Thiết lập nhóm học tập mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-heading text-xs font-semibold mb-1">
                Tên nhóm học
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="VD: Nhóm Ôn Kinh tế Vĩ mô A+"
                className="w-full rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm focus:border-[#6C55C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-heading text-xs font-semibold mb-1">
                Môn học / Chủ đề
              </label>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="VD: Kinh tế học"
                className="w-full rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm focus:border-[#6C55C7] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-heading text-xs font-semibold mb-1">
                Học liệu chia sẻ ban đầu
              </label>
              <select
                value={selectedShareNbId}
                onChange={(e) => setSelectedShareNbId(e.target.value)}
                className="w-full rounded-xl border border-[#E6E2F2] px-3 py-2 text-sm bg-white focus:border-[#6C55C7] focus:outline-none"
              >
                {notebooks.map((nb) => (
                  <option key={nb.id} value={nb.id}>
                    {nb.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="success" size="sm">
              Khởi tạo phòng học
            </Button>
          </div>
        </form>
      )}

      {/* Main Split: Left Active Rooms | Right Selected Room Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {rooms.map((room) => {
            const active = activeRoom?.id === room.id;
            return (
              <div
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                className={`cursor-pointer rounded-2xl border p-5 space-y-3 transition ${
                  active
                    ? "border-[#6C55C7] bg-white ring-2 ring-[#6C55C7]/15 shadow-sm"
                    : "border-[#E6E2F2] bg-white hover:border-[#D2C9F0]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-badge text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F4F0FF] text-[#6C55C7]">
                      {room.subject}
                    </span>
                    <h3 className="font-heading text-sm sm:text-base font-bold text-[#25233A] mt-1">
                      {room.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard
                        ?.writeText(room.inviteCode)
                        .catch(() => {});
                      setCopiedId(room.id);
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF9FE] border border-[#E6E2F2] text-[11px] font-mono-badge font-bold text-[#25233A] hover:border-[#6C55C7]"
                  >
                    {copiedId === room.id ? (
                      <Check className="h-3 w-3 text-[#299B72]" />
                    ) : (
                      <Copy className="h-3 w-3 text-[#6C55C7]" />
                    )}
                    <span>{room.inviteCode}</span>
                  </button>
                </div>

                <div className="text-xs text-[#6E6A89] flex items-center justify-between">
                  <span>{room.members.length} thành viên đang tham gia</span>
                  <span className="font-semibold text-[#6C55C7]">
                    Vào phòng →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {activeRoom && (
          <div className="lg:col-span-7 lumi-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F1EFFA]">
              <div>
                <h3 className="font-heading text-base font-extrabold text-[#25233A]">
                  {activeRoom.name}
                </h3>
                <p className="text-xs text-[#6E6A89] mt-0.5">
                  Học liệu đang ghim:{" "}
                  <strong className="text-[#6C55C7]">
                    {activeRoom.sharedNotebookTitle || activeNotebook.title}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleShareActiveNotebook}
                  leftIcon={<Share2 className="h-3.5 w-3.5" />}
                >
                  Chia sẻ tài liệu đang mở
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    onStartGroupQuiz(
                      activeRoom.sharedNotebookId || activeNotebook.id
                    )
                  }
                  leftIcon={<Swords className="h-3.5 w-3.5" />}
                >
                  Cùng luyện Quiz
                </Button>
              </div>
            </div>

            {/* Group Members Leaderboard */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {activeRoom.members.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#FAF9FE] border border-[#E6E2F2] p-3 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-heading font-bold text-[#25233A] truncate">
                      {idx === 0 ? "🥇 " : idx === 1 ? "🥈 " : "🥉 "}
                      {m.name}
                    </div>
                    <div className="text-[10px] text-[#7C7896]">{m.role}</div>
                  </div>
                  <span className="font-mono-badge font-bold text-[#6C55C7] shrink-0">
                    {m.xp} XP
                  </span>
                </div>
              ))}
            </div>

            {/* Group Discussion Stream */}
            <div className="space-y-3">
              <div className="font-heading text-xs font-bold text-[#585472] flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-[#6C55C7]" />
                <span>Thảo luận bài học trong nhóm</span>
              </div>

              <div className="rounded-xl border border-[#E6E2F2] bg-[#FAF9FE] p-3.5 space-y-2.5 max-h-56 overflow-y-auto">
                {activeRoom.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl bg-white border border-[#E6E2F2] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-bold text-[#6C55C7]">
                        {msg.author}
                      </span>
                      <span className="font-mono-badge text-[10px] text-[#7C7896]">
                        {msg.createdAt}
                      </span>
                    </div>
                    <p className="text-[#25233A] leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendRoomMsg} className="flex gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Gửi ghi chú hoặc câu hỏi thảo luận cho cả nhóm..."
                  className="flex-1 rounded-xl border border-[#E6E2F2] px-3.5 py-2 text-xs sm:text-sm focus:border-[#6C55C7] focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                >
                  Gửi
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
