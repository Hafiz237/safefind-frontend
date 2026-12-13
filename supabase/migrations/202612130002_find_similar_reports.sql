-- Return only safe, public-facing fields for active reports of the opposite type.
-- The caller must own the source report. Secret traits and owner IDs are never returned.
create or replace function public.find_similar_reports(p_report_id uuid)
returns table (
  id uuid,
  jenis text,
  kategori text,
  nama_barang text,
  lokasi text,
  waktu_kejadian text,
  match_score integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  source_report public.reports%rowtype;
  target_kind text;
begin
  select r.*
  into source_report
  from public.reports r
  where r.id = p_report_id
    and r.user_id = (select auth.uid())
    and r.status = 'aktif';

  if not found then
    raise exception 'Source report was not found, is inactive, or is not owned by the current user';
  end if;

  target_kind := case
    when source_report.jenis = 'hilang' then 'temuan'
    else 'hilang'
  end;

  return query
  select
    candidate.id,
    candidate.jenis,
    candidate.kategori,
    candidate.nama_barang,
    candidate.lokasi,
    candidate.waktu_kejadian,
    (
      case
        when lower(candidate.kategori) = lower(source_report.kategori) then 60
        else 0
      end
      + case
          when position(lower(source_report.nama_barang) in lower(candidate.nama_barang)) > 0
            or position(lower(candidate.nama_barang) in lower(source_report.nama_barang)) > 0
          then 30
          else 0
        end
      + case
          when lower(candidate.lokasi) = lower(source_report.lokasi) then 10
          else 0
        end
    )::integer as match_score
  from public.reports candidate
  where candidate.jenis = target_kind
    and candidate.status = 'aktif'
    and candidate.user_id <> (select auth.uid())
    and (
      lower(candidate.kategori) = lower(source_report.kategori)
      or position(lower(source_report.nama_barang) in lower(candidate.nama_barang)) > 0
      or position(lower(candidate.nama_barang) in lower(source_report.nama_barang)) > 0
      or lower(candidate.lokasi) = lower(source_report.lokasi)
    )
  order by 7 desc, candidate.created_at desc;
end;
$$;

revoke all on function public.find_similar_reports(uuid) from public, anon;
grant execute on function public.find_similar_reports(uuid) to authenticated;
