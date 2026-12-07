"use client";

import { Avatar } from "@/components/ui";
import { LiveMark } from "@/components/ranking/RankingTable";
import { Kpis, AvatarLink, NameLink, Tag, ValueBar } from "@/components/ranking/parts";
import rs from "@/components/ranking/ranking.module.css";
import type { MissionDetail } from "@/data/detail";
import { fmt } from "@/lib/format";
import { BackLink, DetailPage, DetailTabs, FanTable, InfoList, ProfileHeader, Section, StatusTag, useDetailTabs } from "./parts";
import styles from "./detail.module.css";

const TABS = [
  { key: "st", label: "참여 방송국" },
  { key: "dn", label: "후원 참여자" },
] as const;

export default function MissionDetailView({ data }: { data: MissionDetail }) {
  const t = useDetailTabs<"st" | "dn">(TABS);
  const battle = data.kind === "battle";
  const kindLabel = battle ? "대결 미션" : "도전 미션";
  const statusLabel = data.status === "live" ? "진행 중" : "완료";
  const top = Math.max(...data.streamers.map((s) => s.gifts), 1);

  return (
    <DetailPage>
      <BackLink href="/soop/mission" label="SOOP 미션 랭킹" />
      <ProfileHeader
        avatar={null}
        name={data.name}
        nameExtra={<StatusTag status={data.status}>{statusLabel}</StatusTag>}
        handle={`${data.streamers.map((s) => s.name).join(" vs ")} · ${data.updatedAt}`}
        badges={[<Tag key="p">SOOP</Tag>, <Tag key="k">{kindLabel}</Tag>]}
      />

      <Kpis items={data.summary} label="미션 요약" />

      <Section title="미션 정보">
        <InfoList
          cols={3}
          items={[
            { label: "종류", value: kindLabel },
            { label: "상태", value: <StatusTag status={data.status}>{statusLabel}</StatusTag> },
            { label: "모금액", value: `${fmt(data.gifts)}개` },
            { label: "시작", value: `${data.start} KST` },
            { label: "종료", value: data.end === "—" ? "—" : `${data.end} KST` },
            { label: "참여 방송국", value: data.streamers.map((s) => s.name).join(" vs ") },
          ]}
        />
      </Section>

      <DetailTabs tabs={TABS} tab={t.tab} onTab={t.setTab} label="미션 참여 보기">
        {t.tab === "st" ? (
          <ul className={styles.people} aria-label="참여 방송국">
            {data.streamers.map((s) => (
                <li key={s.name} className={styles.person}>
                  <AvatarLink href={"/streamer/s16"}>
        <Avatar src={s.avatar} alt="" size={46} live={s.live} />
      </AvatarLink>
                  <div className={styles.personText}>
                    <div className={rs.nameLine}>
                      <NameLink href="/streamer/s16">{s.name}</NameLink>
                      {s.live ? <LiveMark size="sm" /> : null}
                    </div>
                    {battle ? <ValueBar pct={(s.gifts / top) * 100}>{s.share.toFixed(1)}%</ValueBar> : <span className={styles.cellSub}>미션 진행 방송국</span>}
                  </div>
                  <div className={styles.amount}>
                    <small>{battle ? "받은 후원" : "모금액"}</small>
                    <b>{fmt(s.gifts)}개</b>
                  </div>
                </li>
            ))}
          </ul>
        ) : (
          <Section
            title="후원 참여자"
            tag={`TOP ${data.donors.length}`}
            card={false}
            note="후원자가 비공개로 전환하면 이름과 상세 링크가 숨겨져요."
          >
            <FanTable rows={data.donors} gift="모금 참여액" unit="개" caption={`${data.name} 후원 참여자`} identityLabel="참여자" />
          </Section>
        )}
      </DetailTabs>
    </DetailPage>
  );
}
