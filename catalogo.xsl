<?xml version="1.0" encoding="UTF-8"?>
<!--
  catalogo.xsl — Transforma datos.xml en tarjetas HTML para catalog.html
  Parámetro "categoria": todos | cabello | barba | combo | cuidado
-->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:param name="categoria" select="'todos'"/>

  <xsl:template match="/servicios">
    <xsl:variable name="visibles" select="servicio[$categoria = 'todos' or @categoria = $categoria]"/>
    <div class="service-grid" data-total="{count($visibles)}">
      <xsl:apply-templates select="$visibles"/>
    </div>
  </xsl:template>

  <xsl:template match="servicio">
    <article class="service-card reveal" data-categoria="{@categoria}">
      <div class="service-card__top">
        <span class="service-card__icon" aria-hidden="true">
          <xsl:choose>
            <xsl:when test="@categoria = 'cabello'">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
                <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>
              </svg>
            </xsl:when>
            <xsl:when test="@categoria = 'barba'">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 14 15 6l5 5-9 9H6a3 3 0 0 1-3-3z"/><path d="M15 6l-1-2M9 17l2-2"/>
              </svg>
            </xsl:when>
            <xsl:when test="@categoria = 'combo'">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>
              </svg>
            </xsl:when>
            <xsl:otherwise>
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 21c-4-3.2-7-6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4-3 6.8-7 10z"/>
              </svg>
            </xsl:otherwise>
          </xsl:choose>
        </span>
        <xsl:if test="@popular = 'si'">
          <span class="badge">Más pedido</span>
        </xsl:if>
      </div>

      <h3 class="service-card__title"><xsl:value-of select="nombre"/></h3>
      <p class="service-card__desc"><xsl:value-of select="descripcion"/></p>

      <dl class="service-card__meta">
        <div>
          <dt>Duración</dt>
          <dd><xsl:value-of select="duracion"/> min</dd>
        </div>
        <div>
          <dt>Categoría</dt>
          <dd class="cap"><xsl:value-of select="@categoria"/></dd>
        </div>
      </dl>

      <div class="service-card__footer">
        <p class="price">
          <span class="price__currency">RD$</span>
          <xsl:text> </xsl:text>
          <xsl:value-of select="precio"/>
        </p>
        <a class="btn btn--small" href="contact.html?servicio={@id}">
          Reservar
          <span class="visually-hidden"> <xsl:value-of select="nombre"/></span>
        </a>
      </div>
    </article>
  </xsl:template>

</xsl:stylesheet>
