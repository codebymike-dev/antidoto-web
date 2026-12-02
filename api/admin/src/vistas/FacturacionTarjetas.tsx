// Tarjetas de facturación de Alegra en la ficha de una organización (por su NIT) y en un proyecto
// (facturas vinculadas a mano: Alegra no sabe de proyectos). Solo con el permiso finanzas.ver y si
// Alegra está configurada; si no, no se pintan.
import { useState } from 'preact/hooks';
import { api, mensajeError, useDatos } from '../api';
import { pesos } from '../formato';
import { dia, type FinanzasOrganizacion, type FinanzasProyecto } from '../finanzas';
import { Aviso, Boton, Datos, Insignia, Tarjeta } from '../ui/base';

export function FacturacionOrganizacion({ organizacionId }: { organizacionId: string }) {
  const f = useDatos<FinanzasOrganizacion>(`/admin/api/organizaciones/${organizacionId}/finanzas`);
  if (!f.datos?.configurada) return null;
  const d = f.datos;
  return (
    <Tarjeta titulo="Facturación" acciones={d.nit && <a href={`/admin/finanzas/facturas?q=${encodeURIComponent(d.nit)}`}>Ver en Finanzas</a>}>
      {!d.nit ? (
        <p class="suave">Agrega el NIT de la organización para cruzarla con sus facturas de Alegra.</p>
      ) : !d.totales || !d.facturas.length ? (
        <p class="suave">Alegra no tiene facturas para el NIT {d.nit}.</p>
      ) : (
        <>
          <Datos
            filas={[
              ['Facturado este año', pesos(d.totales.facturadoAnio)],
              ['Facturado en total', pesos(d.totales.facturadoTotal)],
              ['Saldo por cobrar', pesos(d.totales.saldo)],
              ['Vencido', d.totales.vencido ? <Insignia tono="peligro">{pesos(d.totales.vencido)}</Insignia> : null],
              ['Última factura', dia(d.totales.ultima)],
            ]}
          />
          <ul class="lista-simple">
            {d.facturas.slice(0, 5).map((x) => (
              <li>
                <span>
                  <strong>{x.numero ?? x.id}</strong>
                  <span class="fila-sub">
                    {dia(x.fecha)} · {pesos(x.total)}
                    {x.estado === 'void' ? ' · anulada' : x.saldo > 0.5 && x.estado === 'open' ? ` · debe ${pesos(x.saldo)}` : ''}
                  </span>
                </span>
                {x.vencida && <Insignia tono="peligro">Vencida</Insignia>}
              </li>
            ))}
          </ul>
        </>
      )}
    </Tarjeta>
  );
}

export function FacturacionProyecto({ proyectoId, editable }: { proyectoId: string; editable: boolean }) {
  const f = useDatos<FinanzasProyecto>(`/admin/api/proyectos/${proyectoId}/finanzas`);
  const [elegida, setElegida] = useState('');
  const [error, setError] = useState<string | null>(null);
  if (!f.datos?.configurada) return null;
  const d = f.datos;
  const hacer = async (metodo: 'POST' | 'DELETE', facturaId: string) => {
    setError(null);
    try {
      await api(`/admin/api/proyectos/${proyectoId}/finanzas${metodo === 'DELETE' ? `?factura=${encodeURIComponent(facturaId)}` : ''}`, { method: metodo, body: metodo === 'POST' ? { facturaId } : {} });
      setElegida('');
      f.recargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };
  const pendiente = d.valor !== null ? Math.max(0, d.valor - d.base) : null;
  return (
    <Tarjeta titulo="Facturación">
      {error && <Aviso tono="error">{error}</Aviso>}
      <Datos
        filas={[
          ['Valor del proyecto', d.valor !== null ? pesos(d.valor) : null],
          ['Facturado', d.facturas.length ? `${pesos(d.facturado)} (base ${pesos(d.base)})` : 'Nada vinculado'],
          ['Cobrado', d.facturas.length ? pesos(d.cobrado) : null],
          ['Por cobrar', d.saldo ? pesos(d.saldo) : null],
          ['Falta por facturar', pendiente ? pesos(pendiente) : null],
        ]}
      />
      {d.facturas.length > 0 && (
        <ul class="lista-simple">
          {d.facturas.map((x) => (
            <li>
              <span>
                <strong>{x.numero ?? x.id}</strong>
                <span class="fila-sub">
                  {dia(x.fecha)} · {pesos(x.total)}
                  {x.saldo > 0.5 && x.estado === 'open' ? ` · debe ${pesos(x.saldo)}` : ''}
                </span>
              </span>
              {x.vencida && <Insignia tono="peligro">Vencida</Insignia>}
              {editable && (
                <Boton chico variante="fantasma" onClick={() => hacer('DELETE', x.id)} aria-label={`Quitar la factura ${x.numero ?? x.id} del proyecto`}>
                  Quitar
                </Boton>
              )}
            </li>
          ))}
        </ul>
      )}
      {editable &&
        (d.candidatas.length ? (
          <form
            class="factura-vinculos"
            onSubmit={(e) => {
              e.preventDefault();
              if (elegida) hacer('POST', elegida);
            }}
          >
            <label class="sr" for="factura-proyecto">
              Factura de Alegra para vincular
            </label>
            <select id="factura-proyecto" value={elegida} onChange={(e) => setElegida((e.target as HTMLSelectElement).value)}>
              <option value="">Elegir una factura de la organización</option>
              {d.candidatas.map((x) => (
                <option value={x.id}>
                  {x.numero ?? x.id} · {dia(x.fecha)} · {pesos(x.total)}
                </option>
              ))}
            </select>
            <Boton type="submit" chico disabled={!elegida}>
              Vincular
            </Boton>
          </form>
        ) : (
          <p class="suave">{d.nit ? 'No hay facturas de esta organización sin vincular.' : 'La organización no tiene NIT: agrégalo para ver sus facturas de Alegra.'}</p>
        ))}
    </Tarjeta>
  );
}
