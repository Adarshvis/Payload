import { headers as getHeaders } from 'next/headers'
import Image from 'next/image'
import { getPayload } from 'payload'
import React from 'react'
import { fileURLToPath } from 'url'

import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import type { SiteSettingsUI } from '@/types/site-settings-ui'
import styles from '@/components/SchoolAnalysisNew.module.css'
import { renderRichText } from '@/utils/renderRichText'
import './styles.css'

export const runtime = 'nodejs'

export default async function HomePage() {
  const headers = await getHeaders()

  // Use the standard getPayload function
  const config = (await import('@payload-config')).default
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers })
  const adminRoute = (payload.config as any)?.routes?.admin ?? '/admin'

  // Fetch site settings
  const siteSettings = await payload.findGlobal({
    slug: 'siteSettings',
  })
  const siteSettingsUI = siteSettings as SiteSettingsUI

  // Fetch homepage content
  const homepage = await payload.find({
    collection: 'pages',
    where: {
      slug: {
        equals: 'home',
      },
    },
    limit: 1,
  })

  // Fetch all published pages for navigation
  const allPages = await payload.find({
    collection: 'pages',
    where: {
      status: {
        equals: 'published',
      },
    },
    limit: 10, // Limit to 10 pages for navigation
  })

  const page = homepage.docs[0]

  // Debug: Log what we're getting (Server-side)
  if (process.env.NODE_ENV === 'development') {
    console.log('Homepage found:', !!page);
    if (page) {
      console.log('Page layout:', page.layout);
    }
  }

  const fileURL = `vscode://file/${fileURLToPath(import.meta.url)}`

  return (
    <div className="home">
      {/* Header */}
      <Header siteSettings={siteSettingsUI} pages={allPages.docs} />

      {/* Main Content */}
      <main className="main-content">
        {/* Render blocks dynamically */}
        {page?.layout?.map((block: any, index: number) => {
          if (block.blockType === 'heroBlock') {
            return (
              <section key={index} className="hero-section">
                {/* Hero Image with baseline */}
                <div className="hero-image-container">
                  {block.heroImage && (
                    <img
                      className="hero-image"
                      src={typeof block.heroImage === 'string' ? block.heroImage : block.heroImage.url || ''}
                      alt={typeof block.heroImage === 'string' ? 'Hero Image' : block.heroImage.alt || 'Hero Image'}
                    />
                  )}
                </div>
                <div className="hero-container" style={{ paddingTop: '2rem' }}>

                  {/* Headings */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(4px, 1vw, 6px)' }}>
                    <h1 className="hero-title">
                      {block.headline || 'Transformative Governance in School Education'}
                    </h1>
                    <p className="hero-subtitle">
                      {block.subHeadline || 'A Unified-Platform Solution for Schools, Government, Students, and Parents'}
                    </p>
                  </div>

                  {/* Buttons */}
                  <div className="hero-buttons">
                    {block.primaryButton && (
                      <a href={block.primaryButton.url || '#'} className="btn btn-primary">
                        {block.primaryButton.label || 'Login'}
                        {block.primaryButton.icon && block.primaryButton.icon !== 'none' && (
                          <i className={`fas fa-${block.primaryButton.icon === 'angle-down' ? 'angle-down' : 'arrow-right'}`}></i>
                        )}
                      </a>
                    )}

                    {block.secondaryButton && (
                      <a href={block.secondaryButton.url || '#'} className="btn btn-secondary">
                        {block.secondaryButton.label || 'Learn More'}
                        {block.secondaryButton.icon && block.secondaryButton.icon !== 'none' && (
                          <i className={`fas fa-${block.secondaryButton.icon === 'angle-down' ? 'angle-down' : 'arrow-right'}`}></i>
                        )}
                      </a>
                    )}
                  </div>
                </div>
              </section>
            )
          }
          return null
        })}

        {/* Fallback Hero Block - Show if no page or no hero block found */}
        {(!page || !page.layout || !page.layout.some((block: any) => block.blockType === 'heroBlock')) && (
          <section className="hero-section">
            {/* Placeholder Hero Image with baseline */}
            <div className="hero-image-container">
              <img
                className="hero-image"
                src="https://placehold.co/470x220"
                alt="Hero Image Placeholder"
              />
            </div>
            <div className="hero-container" style={{ paddingTop: '2rem' }}>
              {/* Headings */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(4px, 1vw, 6px)' }}>
                <h1 className="hero-title">Transformative Governance in School Education</h1>
                <p className="hero-subtitle">A Unified-Platform Solution for Schools, Government, Students, and Parents</p>
              </div>

              {/* Buttons */}
              <div className="hero-buttons">
                <a href="#" className="btn btn-primary">
                  Login
                  <i className="fas fa-angle-down"></i>
                </a>
                <a href="#" className="btn btn-secondary">
                  Learn More
                  <i className="fas fa-arrow-right"></i>
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Additional Layout Blocks */}
        {page?.layout?.map((block: any, index: number) => {
          // Skip heroBlock as it's already handled above
          if (block.blockType === 'heroBlock') {
            return null
          }

          // School Analysis Block
          if (block.blockType === 'schoolAnalysisBlock') {
            return (
              <div key={index} className={styles.schoolAnalysisWrapper}>
                <div className={styles.schoolAnalysisTitle}>
                  {block.title || 'School Analysis'}
                </div>
                <div
                  className={styles.schoolAnalysisSection}
                  style={{
                    backgroundImage: block.backgroundImage?.url ? `url('${block.backgroundImage.url}')` : undefined,
                  }}
                >
                  <div className={styles.schoolAnalysisContainer}>
                    <div className={styles.schoolAnalysisContent}>

                      {/* State Table Component */}
                      <div className={styles.stateTableSection}>
                        <div className={styles.stateTableCard}>
                          <div className={styles.stateTableHeader}>
                            <div className={styles.tableHeaderCell}>
                              <div className={styles.headerText}>
                                {block.stateTableData?.title || 'State'}
                              </div>
                            </div>
                            <div className={`${styles.tableHeaderCell} ${styles.sortable}`}>
                              <div className={styles.headerText}>
                                {block.stateTableData?.subtitle || 'No.of School'}
                              </div>
                              <div className={styles.sortIcon}>
                                <i className="fas fa-angle-down"></i>
                              </div>
                            </div>
                          </div>

                          <div className={styles.stateTableBody}>
                            <div className={styles.stateTableContent}>
                              {block.stateTableData?.states?.slice(0, 16).map((state: any, stateIndex: number) => (
                                <div key={stateIndex} className={styles.stateTableRow}>
                                  <div className={styles.rankCell}>
                                    {state.rank}
                                  </div>
                                  <div className={styles.stateCell}>
                                    {state.stateName}
                                  </div>
                                  <div className={styles.schoolsCell}>
                                    {state.schoolCount}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Map Component */}
                      <div className={styles.mapSection}>
                        <div className={styles.mapContainer}>
                          {block.mapComponent?.mapImage ? (
                            <img
                              className={styles.mapImage}
                              src={typeof block.mapComponent.mapImage === 'string' ? block.mapComponent.mapImage : block.mapComponent.mapImage.url || ''}
                              alt={block.mapComponent?.mapTitle || 'India Map'}
                            />
                          ) : (
                            <div className={styles.mapPlaceholder}>
                              {block.mapComponent?.mapTitle || 'Map Placeholder'}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Statistics Cards Component */}
                      <div className={styles.statisticsSection}>
                        {/* National Data Card */}
                        <div className={styles.statisticsCard}>
                          <div className={styles.cardHeader}>
                            <div className={styles.cardTitle}>
                              {block.statisticsCards?.nationalDataTitle || 'All India/National (2023-24)'}
                            </div>
                          </div>
                          <div className={styles.nationalStatsContent}>
                            {/* Schools Data */}
                            <div className={styles.nationalStatItem}>
                              <div className={styles.statCategorySection}>
                                <div className={styles.statCategory}>No.of Schools</div>
                                <div className={styles.statTotal}>
                                  {block.statisticsCards?.schoolsData?.total || '1471891'}
                                </div>
                              </div>
                              <div className={styles.statBreakdown}>
                                <div className={styles.breakdownItem}>
                                  <div className={styles.breakdownLabel}>Urban</div>
                                  <div className={styles.breakdownValue}>
                                    {block.statisticsCards?.schoolsData?.urban || '2.60 Lakh'}
                                  </div>
                                </div>
                                <div className={styles.breakdownItem}>
                                  <div className={styles.breakdownLabel}>Rural</div>
                                  <div className={styles.breakdownValue}>
                                    {block.statisticsCards?.schoolsData?.rural || '12.12 Lakh'}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Teachers Data */}
                            <div className={styles.nationalStatItem}>
                              <div className={styles.statCategorySection}>
                                <div className={styles.statCategory}>No.of Teachers</div>
                                <div className={styles.statTotal}>
                                  {block.statisticsCards?.teachersData?.total || '1471891'}
                                </div>
                              </div>
                              <div className={styles.statBreakdown}>
                                <div className={styles.breakdownItem}>
                                  <div className={styles.breakdownLabel}>Male</div>
                                  <div className={styles.breakdownValue}>
                                    {block.statisticsCards?.teachersData?.male || '45.77 Lakh'}
                                  </div>
                                </div>
                                <div className={styles.breakdownItem}>
                                  <div className={styles.breakdownLabel}>Female</div>
                                  <div className={styles.breakdownValue}>
                                    {block.statisticsCards?.teachersData?.female || '58.31 Lakh'}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Students Data */}
                            <div className={styles.nationalStatItem}>
                              <div className={styles.statCategorySection}>
                                <div className={styles.statCategory}>No.of Students</div>
                                <div className={styles.statTotal}>
                                  {block.statisticsCards?.studentsData?.total || '1471891'}
                                </div>
                              </div>
                              <div className={styles.statBreakdown}>
                                <div className={styles.breakdownItem}>
                                  <div className={styles.breakdownLabel}>Boys</div>
                                  <div className={styles.breakdownValue}>
                                    {block.statisticsCards?.studentsData?.boys || '12.60 Crore'}
                                  </div>
                                </div>
                                <div className={styles.breakdownItem}>
                                  <div className={styles.breakdownLabel}>Girls</div>
                                  <div className={styles.breakdownValue}>
                                    {block.statisticsCards?.studentsData?.girls || '11.12 Crore'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Impact Metrics Card */}
                        <div className={styles.statisticsCard}>
                          <div className={styles.cardHeader}>
                            <div className={styles.cardTitle}>
                              {block.statisticsCards?.impactMetricsTitle || 'Impact of Various Schemes and Initiatives'}
                            </div>
                          </div>
                          <div className={styles.impactMetricsContent}>
                            {block.statisticsCards?.impactMetrics?.map((metric: any, metricIndex: number) => (
                              <div key={metricIndex} className={styles.impactMetricItem}>
                                <div className={styles.metricName}>{metric.title}</div>
                                {metric.secondaryLabel && metric.secondaryValue ? (
                                  <div className={styles.metricBreakdown}>
                                    <div className={styles.metricBreakdownItem}>
                                      <div className={styles.metricSubLabel}>{metric.primaryLabel}</div>
                                      <div className={styles.metricSubValue}>{metric.primaryValue}</div>
                                    </div>
                                    <div className={styles.metricBreakdownItem}>
                                      <div className={styles.metricSubLabel}>{metric.secondaryLabel}</div>
                                      <div className={styles.metricSubValue}>{metric.secondaryValue}</div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className={styles.metricSingleValue}>{metric.primaryValue}</div>
                                )}
                              </div>
                            )) || (
                                // Default metrics if none provided
                                <>
                                  <div className={styles.impactMetricItem}>
                                    <div className={styles.metricName}>Gross Enrollment Ratio</div>
                                    <div className={styles.metricBreakdown}>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Middle</div>
                                        <div className={styles.metricSubValue}>89.5%</div>
                                      </div>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Secondary</div>
                                        <div className={styles.metricSubValue}>66.5%</div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className={styles.impactMetricItem}>
                                    <div className={styles.metricName}>Dropout Rate</div>
                                    <div className={styles.metricBreakdown}>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Preparatory</div>
                                        <div className={styles.metricSubValue}>3.7%</div>
                                      </div>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Secondary</div>
                                        <div className={styles.metricSubValue}>10.5%</div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className={styles.impactMetricItem}>
                                    <div className={styles.metricName}>Pupil-Teacher Rate</div>
                                    <div className={styles.metricBreakdown}>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Preparatory</div>
                                        <div className={styles.metricSubValue}>13.0</div>
                                      </div>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Middle</div>
                                        <div className={styles.metricSubValue}>18.0</div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className={styles.impactMetricItem}>
                                    <div className={styles.metricName}>Transition Rate</div>
                                    <div className={styles.metricBreakdown}>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Prep to Middle</div>
                                        <div className={styles.metricSubValue}>3.7%</div>
                                      </div>
                                      <div className={styles.metricBreakdownItem}>
                                        <div className={styles.metricSubLabel}>Middle to Secondary</div>
                                        <div className={styles.metricSubValue}>10.5%</div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className={styles.impactMetricItem}>
                                    <div className={styles.metricName}>Schools with Electricity Connection</div>
                                    <div className={styles.metricSingleValue}>91.77%</div>
                                  </div>
                                  <div className={styles.impactMetricItem}>
                                    <div className={styles.metricName}>Schools with Drinking Water</div>
                                    <div className={styles.metricSingleValue}>98.33%</div>
                                  </div>
                                </>
                              )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          // Key Stats Block
          if (block.blockType === 'keyStatsBlock') {
            return (
              <section key={index} className="key-stats-section">
                <div className="key-stats-container">
                  <div className="key-stats-grid">
                    {block.stats?.map((stat: any, statIndex: number) => (
                      <div key={statIndex} className="key-stat-item">
                        {stat.icon && (
                          <div className="stat-icon">
                            <img
                              src={typeof stat.icon === 'string' ? stat.icon : stat.icon.url || ''}
                              alt={typeof stat.icon === 'string' ? 'Stat Icon' : stat.icon.alt || 'Stat Icon'}
                              width={48}
                              height={48}
                            />
                          </div>
                        )}
                        <div className="stat-content">
                          <div className="stat-value">{stat.value}</div>
                          <div className="stat-label">{stat.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )
          }

          // Learn More About Us Block
          if (block.blockType === 'learnMoreAboutUsBlock') {
            return (
              <section key={index} className="learn-about-us-section">
                <h2 className="learn-about-us-title">{block.sectionTitle}</h2>

                {/* Tab Navigation */}
                <div className="learn-about-us-tabs">
                  {block.tabs?.map((tab: any, tabIndex: number) => (
                    <button
                      key={tabIndex}
                      className={`learn-about-us-tab ${tabIndex === 0 ? 'active' : ''}`}
                      data-tab-index={tabIndex}
                    >
                      {tab.tabTitle}
                    </button>
                  ))}
                </div>

                {/* Content Area */}
                <div className="learn-about-us-content">
                  {block.tabs?.map((tab: any, tabIndex: number) => (
                    <div key={tabIndex} className={`learn-about-us-tab-content ${tabIndex === 0 ? 'active' : ''}`}>
                      {/* Image Section */}
                      <div className="learn-about-us-image">
                        {tab.image && (
                          <img
                            src={typeof tab.image === 'string' ? tab.image : tab.image.url || ''}
                            alt={typeof tab.image === 'string' ? 'Learn About Us' : tab.image.alt || 'Learn About Us'}
                          />
                        )}
                      </div>

                      {/* Text Content Section */}
                      <div className="learn-about-us-text">
                        {tab.headline && (
                          <h3 className="learn-about-us-headline">{tab.headline}</h3>
                        )}
                        {tab.content && (
                          <div className="learn-about-us-description">
                            {renderRichText(tab.content)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          }

          // Events Listing Block - Exact Figma Design
          if (block.blockType === 'eventsListingBlock') {
            return (
              <section key={index} className="events-section">
                <h2 className="events-title">{block.sectionTitle}</h2>

                <div className="events-wrapper">
                  <div className="events-container">
                    <div className="event-split">
                      {/* Featured Event */}
                      {block.featuredEvent && (
                        <div className="featured-event">
                          {/* Debug: Log featured event data */}
                          {process.env.NODE_ENV === 'development' && (
                            <script
                              dangerouslySetInnerHTML={{
                                __html: `console.log('Featured event data:', ${JSON.stringify(block.featuredEvent)});`
                              }}
                            />
                          )}
                          <div className="featured-event-image">
                            {typeof block.featuredEvent === 'object' && block.featuredEvent.featuredImage && (
                              <img
                                src={typeof block.featuredEvent.featuredImage === 'string'
                                  ? block.featuredEvent.featuredImage
                                  : block.featuredEvent.featuredImage.url || ''}
                                alt={typeof block.featuredEvent.featuredImage === 'string'
                                  ? block.featuredEvent.title || 'Featured Event'
                                  : block.featuredEvent.featuredImage.alt || block.featuredEvent.title || 'Featured Event'}
                              />
                            )}
                          </div>
                          <div className="featured-event-content">
                            <h3 className="featured-event-title">
                              {typeof block.featuredEvent === 'object' ? block.featuredEvent.title : 'Featured Event'}
                            </h3>
                            <p className="featured-event-date">
                              {typeof block.featuredEvent === 'object' && block.featuredEvent.startDate && block.featuredEvent.endDate ? (
                                `${new Date(block.featuredEvent.startDate).toLocaleDateString('en-US', {
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric'
                                })} to ${new Date(block.featuredEvent.endDate).toLocaleDateString('en-US', {
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}.`
                              ) : typeof block.featuredEvent === 'object' && block.featuredEvent.startDate ? (
                                new Date(block.featuredEvent.startDate).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })
                              ) : ''}
                            </p>
                          </div>
                          <div className="featured-event-description">
                            {typeof block.featuredEvent === 'object' && block.featuredEvent.description &&
                              renderRichText(block.featuredEvent.description)}
                          </div>
                        </div>
                      )}

                      {/* Upcoming Events List */}
                      {block.upcomingEvents && block.upcomingEvents.length > 0 && (
                        <div className="upcoming-list">
                          {process.env.NODE_ENV === 'development' && (
                            <script
                              dangerouslySetInnerHTML={{
                                __html: `console.log('Upcoming events data:', ${JSON.stringify(block.upcomingEvents)});`
                              }}
                            />
                          )}
                          {block.upcomingEvents.map((eventItem: any, eventIndex: number) => {
                            const event = eventItem.event;
                            if (!event) return null;

                            return (
                              <div key={eventIndex} className="upcoming-event-item">
                                <div className="upcoming-event-image">
                                  {typeof event === 'object' && event.thumbnailImage ? (
                                    <img
                                      src={typeof event.thumbnailImage === 'string'
                                        ? event.thumbnailImage
                                        : event.thumbnailImage.url || ''}
                                      alt={typeof event.thumbnailImage === 'string'
                                        ? event.title || 'Event'
                                        : event.thumbnailImage.alt || event.title || 'Event'}
                                    />
                                  ) : (
                                    <div className="upcoming-event-placeholder">
                                      No Image
                                    </div>
                                  )}
                                </div>
                                <div className="upcoming-event-content">
                                  <h4 className="upcoming-event-title">
                                    {typeof event === 'object' ? event.title : 'Event'}
                                  </h4>
                                  <div className="upcoming-event-description">
                                    {typeof event === 'object' && event.description &&
                                      renderRichText(event.description)}
                                  </div>
                                  <div className="upcoming-event-date">
                                    {typeof event === 'object' && event.startDate && (
                                      new Date(event.startDate).toLocaleDateString('en-US', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                      })
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )
          }

          // Contact Form Block - Exact Figma Design
          if (block.blockType === 'contactFormBlock') {
            return (
              <section key={index} className="contact-section">
                <div className="contact-container">
                  {/* Left Column - Contact Information */}
                  <div className="contact-info">
                    {/* Logos Section */}
                    <div className="contact-logos">
                      {block.contactInfo?.govLogo && (
                        <div className="gov-logo-container">
                          <img
                            src={typeof block.contactInfo.govLogo === 'string'
                              ? block.contactInfo.govLogo
                              : block.contactInfo.govLogo.url || ''}
                            alt="Government of Goa Logo"
                            className="gov-logo"
                          />
                        </div>
                      )}
                      {block.contactInfo?.councilLogo && (
                        <div className="council-logo-container">
                          <img
                            src={typeof block.contactInfo.councilLogo === 'string'
                              ? block.contactInfo.councilLogo
                              : block.contactInfo.councilLogo.url || ''}
                            alt="Goa State Higher Education Council Logo"
                            className="council-logo"
                          />
                        </div>
                      )}
                    </div>

                    {/* Contact Details */}
                    <div className="contact-details">
                      <h2 className="organization-name">
                        {block.contactInfo?.organizationName || 'GOVERNMENT OF GOA'}
                      </h2>
                      <h3 className="council-name">
                        {block.contactInfo?.councilName || 'Goa State Higher Education Council'}
                      </h3>
                      <p className="contact-address">
                        {block.contactInfo?.address || 'Goa Education Complex, Alto, Porvorim – Goa'}
                      </p>
                      <p className="contact-phone-email">
                        {block.contactInfo?.phone && block.contactInfo?.email
                          ? `${block.contactInfo.phone}   Email: ${block.contactInfo.email}`
                          : block.contactInfo?.phone || block.contactInfo?.email || 'Tel: 2410824/2415585   Email: research-dhe.goa@gov.in'
                        }
                      </p>
                    </div>
                  </div>

                  {/* Right Column - Contact Form */}
                  <div className="contact-form-container">
                    {/* Form Header */}
                    <div className="contact-form-header">
                      <h2 className="contact-form-title">
                        {block.sectionTitle || 'Get In Touch'}
                      </h2>
                      <p className="contact-form-intro">
                        {block.introText || 'Our experts will reach out to Schedule a guided demo of our Student information Cloud!'}
                      </p>
                    </div>

                    {/* Contact Form - Exact Figma Structure */}
                    <div className="contact-form">
                      <div className="form-fields">
                        {/* Row 1: First Name, Last Name */}
                        <div className="form-row">
                          <div className="form-field">
                            <label className="form-label">
                              {block.formFields?.firstName?.label || 'First Name*'}
                            </label>
                            <div className="form-input-container">
                              <input
                                type="text"
                                className="form-input"
                                placeholder={block.formFields?.firstName?.placeholder || 'Placeholder'}
                                required={block.formFields?.firstName?.required !== false}
                              />
                            </div>
                          </div>
                          <div className="form-field">
                            <label className="form-label">
                              {block.formFields?.lastName?.label || 'Last Name*'}
                            </label>
                            <div className="form-input-container">
                              <input
                                type="text"
                                className="form-input"
                                placeholder={block.formFields?.lastName?.placeholder || 'Placeholder'}
                                required={block.formFields?.lastName?.required !== false}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Email, Phone */}
                        <div className="form-row">
                          <div className="form-field">
                            <label className="form-label">
                              {block.formFields?.email?.label || 'Email*'}
                            </label>
                            <div className="form-input-container">
                              <input
                                type="email"
                                className="form-input"
                                placeholder={block.formFields?.email?.placeholder || 'http://example.com'}
                                required={block.formFields?.email?.required !== false}
                              />
                            </div>
                          </div>
                          <div className="form-field">
                            <label className="form-label">
                              {block.formFields?.phone?.label || 'Phone Number*'}
                            </label>
                            <div className="phone-field">
                              <div className="phone-prefix">
                                <span>{block.formFields?.phone?.countryCode || '+91'}</span>
                                <span className="caret-down">▼</span>
                              </div>
                              <input
                                type="tel"
                                className="phone-input"
                                placeholder={block.formFields?.phone?.placeholder || 'Placeholder'}
                                required={block.formFields?.phone?.required !== false}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Row 3: Job Title, School/District */}
                        <div className="form-row">
                          <div className="form-field">
                            <label className="form-label">
                              {block.formFields?.jobTitle?.label || 'Job Title*'}
                            </label>
                            <div className="form-input-container">
                              <input
                                type="text"
                                className="form-input"
                                placeholder={block.formFields?.jobTitle?.placeholder || 'Placeholder'}
                                required={block.formFields?.jobTitle?.required !== false}
                              />
                            </div>
                          </div>
                          <div className="form-field">
                            <label className="form-label">
                              {block.formFields?.schoolDistrict?.label || 'School/District*'}
                            </label>
                            <div className="form-input-container">
                              <input
                                type="text"
                                className="form-input"
                                placeholder={block.formFields?.schoolDistrict?.placeholder || 'Placeholder'}
                                required={block.formFields?.schoolDistrict?.required !== false}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Message Field */}
                        <div className="form-field full-width">
                          <label className="form-label">
                            {block.formFields?.message?.label || 'How can we help?'}
                          </label>
                          <div className="form-textarea-container">
                            <textarea
                              className="form-textarea"
                              placeholder={block.formFields?.message?.placeholder || 'Placeholder'}
                              rows={4}
                              required={block.formFields?.message?.required === true}
                            />
                            <div className="textarea-resize-handle">
                              <div className="resize-icon"></div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <button type="submit" className="submit-button">
                        {block.formFields?.submitButton?.text || 'Submit'}
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )
          }

          // Add other block types here as needed

          return (
            <section key={index} className={`section section-${block.blockType}`}>
              <div className="block-content">
                <p>Block type: {block.blockType}</p>
                {/* Add specific rendering logic for each block type */}
              </div>
            </section>
          )
        })}

        {/* Fallback content if no page is found */}
        {!page && (
          <div className="content">
            <picture>
              <source srcSet="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg" />
              <Image
                alt="Payload Logo"
                height={65}
                src="https://raw.githubusercontent.com/payloadcms/payload/main/packages/ui/src/assets/payload-favicon.svg"
                width={65}
              />
            </picture>
            {!user && <h1>Welcome to SamX.</h1>}
            {user && <h1>Welcome back, {user.email}</h1>}
            <div className="links">
              <a
                className="admin"
                href={adminRoute}
                rel="noopener noreferrer"
                target="_blank"
              >
                Go to admin panel
              </a>
              <a
                className="docs"
                href="https://payloadcms.com/docs"
                rel="noopener noreferrer"
                target="_blank"
              >
                Documentation
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Client-side JavaScript for Learn More About Us tabs */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            document.addEventListener('DOMContentLoaded', function() {
              const tabButtons = document.querySelectorAll('.learn-about-us-tab');
              const tabContents = document.querySelectorAll('.learn-about-us-tab-content');
              
              tabButtons.forEach(button => {
                button.addEventListener('click', function() {
                  const tabIndex = this.getAttribute('data-tab-index');
                  
                  // Remove active class from all tabs and contents
                  tabButtons.forEach(btn => btn.classList.remove('active'));
                  tabContents.forEach(content => content.classList.remove('active'));
                  
                  // Add active class to clicked tab and corresponding content
                  this.classList.add('active');
                  if (tabContents[tabIndex]) {
                    tabContents[tabIndex].classList.add('active');
                  }
                });
              });
            });
          `,
        }}
      />

      {/* Footer */}
      <Footer block={siteSettingsUI?.footer} />
    </div>
  )
}
