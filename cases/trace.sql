-- SQLite · 模拟商家售后排查。所有时间属于同一天、同一时区。
-- 一张工单可能有多个包裹。仓库及物流记录都可能缺失或重复。
-- 先分别汇总，再连接到应查包裹清单，避免丢掉无回执项或产生多行。
WITH
packages(ticket, parcel) AS (
  VALUES ('T-81','P1'), ('T-82','P2'), ('T-83','P3'),
         ('T-83','P4'), ('T-84','P5'), ('T-85','P6')
),
warehouse(ticket, parcel, kind, at_time) AS (
  VALUES ('T-81','P1','STOP','10:06'),
         ('T-82','P2','OUT', '10:01'),
         ('T-83','P3','STOP','10:06'),
         ('T-83','P4','OUT', '10:05'),
         ('T-84','P5','STOP','10:06')
),
carrier(ticket, parcel, picked_at) AS (
  VALUES ('T-82','P2','10:02'),
         ('T-83','P4','10:09'),
         ('T-83','P4','10:09'), -- 同一揽收记录重复回传
         ('T-84','P5','10:09')
),
stops AS (
  SELECT ticket, parcel, MAX(at_time) AS stop_at
    FROM warehouse
   WHERE kind = 'STOP' AND at_time <= '10:12'
   GROUP BY ticket, parcel
),
scans AS (
  SELECT ticket, parcel, MIN(picked_at) AS picked_at
    FROM carrier
   WHERE picked_at <= '10:12'
   GROUP BY ticket, parcel
)
SELECT p.ticket, p.parcel, stop_at, picked_at,
       CASE
         WHEN picked_at IS NOT NULL AND stop_at IS NOT NULL THEN '记录冲突'
         WHEN picked_at IS NOT NULL THEN '承运商已揽收'
         WHEN stop_at IS NOT NULL THEN '仓库确认停发'
         ELSE '回执不足'
       END AS finding
  FROM packages p
  LEFT JOIN stops USING (ticket, parcel)
  LEFT JOIN scans USING (ticket, parcel)
 ORDER BY p.ticket, p.parcel;
