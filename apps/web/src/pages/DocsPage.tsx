import { ArrowLeft, ArrowRight, BookOpen, Code2, FileText } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { matches } from "../components/ListControls";
import { Markdown } from "../components/Markdown";
import { buttonClass, Pressable, SearchField, Spinner } from "../components/ui";
import {
  ARTICLE_GROUPS,
  ARTICLE_IDS,
  type ArticleId,
  type Articles,
  articleNeighbors,
  loadArticles,
  plainArticleText,
} from "../help/articles";
import { currentLanguage, t } from "../lib/i18n";
import { globalPaths } from "../lib/routes";

function isArticleId(value: string | null): value is ArticleId {
  return value !== null && (ARTICLE_IDS as readonly string[]).includes(value);
}

/**
 * Built-in Build Help & Docs center: searchable, multi-language articles
 * organised by workflow, with no external PDF or repository links.
 */
export function DocsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<Articles | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);

  const requested = searchParams.get("topic");
  const activeId: ArticleId = isArticleId(requested) ? requested : "start";

  useEffect(() => {
    loadArticles(currentLanguage())
      .then(setArticles)
      .catch(() => setFailed(true));
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll back to top when switching article
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [activeId]);

  const selectArticle = (id: ArticleId) => {
    setSearchParams(id === "start" ? {} : { topic: id });
  };

  const searching = query.trim() !== "";
  const filteredIds = useMemo(() => {
    if (!articles) return [];
    return ARTICLE_IDS.filter((id) =>
      matches(query, articles[id].title, plainArticleText(articles[id].body)),
    );
  }, [articles, query]);

  const activeGroup = useMemo(
    () => ARTICLE_GROUPS.find((group) => group.ids.includes(activeId))?.label ?? "Get started",
    [activeId],
  );
  const neighbors = articleNeighbors(activeId);

  return (
    <AppShell
      crumbs={[{ label: t("Docs") }]}
      scope="global"
      actions={
        <Link to={globalPaths.apiDocs} className={buttonClass("secondary", "sm")}>
          <Code2 size={13} strokeWidth={1.75} />
          <span>{t("Public API")}</span>
        </Link>
      }
    >
      <div className="flex h-full min-h-0 flex-col bg-canvas">
        <header className="shrink-0 border-b border-border-default bg-surface px-5 py-4">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="flex items-center gap-2 text-base font-semibold text-fg">
                <BookOpen size={16} strokeWidth={1.75} className="shrink-0 text-accent" />
                {t("Build: A Beginner’s Guide")}
              </h1>
              <p className="mt-0.5 text-xs text-fg-secondary">
                {t("Everything from your first app to putting it online, step by step.")}
              </p>
            </div>
            <div className="w-full sm:w-64">
              <SearchField
                value={query}
                onValueChange={setQuery}
                placeholder={t("Search help")}
                aria-label={t("Search help")}
              />
            </div>
          </div>
        </header>

        {!articles && !failed && (
          <div className="flex flex-1 items-center justify-center gap-2 text-sm text-fg-muted">
            <Spinner /> {t("Loading help…")}
          </div>
        )}

        {failed && (
          <div className="flex flex-1 items-center justify-center p-6">
            <p role="alert" className="text-sm text-danger">
              {t("Help could not be loaded. Check your connection and open it again.")}
            </p>
          </div>
        )}

        {articles && (
          <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col md:flex-row">
            <nav
              aria-label={t("Help articles")}
              className="shrink-0 border-b border-border-default bg-surface-subtle/50 p-4 md:w-64 md:overflow-y-auto md:border-r md:border-b-0"
            >
              {searching ? (
                filteredIds.length === 0 ? (
                  <p className="text-xs text-fg-secondary">
                    {t("No article mentions that. Try fewer words, or the full guide below.")}
                  </p>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {filteredIds.map((id) => (
                      <SidebarLink
                        key={id}
                        title={articles[id].title}
                        active={id === activeId}
                        onSelect={() => {
                          selectArticle(id);
                          setQuery("");
                        }}
                      />
                    ))}
                  </ul>
                )
              ) : (
                <div className="flex flex-col gap-5">
                  {ARTICLE_GROUPS.map((group) => (
                    <section key={group.label}>
                      <p className="mb-1.5 px-2.5 text-2xs font-medium tracking-[0.06em] text-fg-muted uppercase">
                        {t(group.label)}
                      </p>
                      <ul className="flex flex-col gap-0.5">
                        {group.ids.map((id) => (
                          <SidebarLink
                            key={id}
                            title={articles[id].title}
                            active={id === activeId}
                            onSelect={() => selectArticle(id)}
                          />
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </nav>

            <div
              ref={contentRef}
              className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8"
            >
              <article className="mx-auto max-w-3xl">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center rounded-md bg-accent-subtle px-2 py-0.5 text-2xs font-medium text-accent">
                    {t(activeGroup)}
                  </span>
                  <span className="text-2xs font-mono text-fg-muted">
                    {ARTICLE_IDS.indexOf(activeId) + 1} / {ARTICLE_IDS.length}
                  </span>
                </div>

                <div className="rounded-xl border border-border-default bg-surface p-6 shadow-xs sm:p-8">
                  <h2 className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                    {articles[activeId].title}
                  </h2>
                  <div className="mt-4 text-sm leading-relaxed">
                    <Markdown>{articles[activeId].body}</Markdown>
                  </div>
                </div>

                {(neighbors.prev || neighbors.next) && (
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {neighbors.prev ? (
                      <Pressable
                        onClick={() => selectArticle(neighbors.prev!)}
                        className="flex items-center gap-3 rounded-xl border border-border-default bg-surface p-4 text-left transition-colors hover:border-border-strong hover:bg-surface-subtle"
                      >
                        <ArrowLeft size={15} className="shrink-0 text-fg-muted" />
                        <span className="min-w-0 truncate text-sm font-medium text-fg">
                          {articles[neighbors.prev].title}
                        </span>
                      </Pressable>
                    ) : (
                      <span className="hidden sm:block" />
                    )}
                    {neighbors.next && (
                      <Pressable
                        onClick={() => selectArticle(neighbors.next!)}
                        className="flex items-center justify-end gap-3 rounded-xl border border-border-default bg-surface p-4 text-right transition-colors hover:border-border-strong hover:bg-surface-subtle"
                      >
                        <span className="min-w-0 truncate text-sm font-medium text-fg">
                          {articles[neighbors.next].title}
                        </span>
                        <ArrowRight size={15} className="shrink-0 text-fg-muted" />
                      </Pressable>
                    )}
                  </div>
                )}
              </article>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function SidebarLink({
  title,
  active,
  onSelect,
}: {
  title: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <Pressable
        onClick={onSelect}
        className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
          active
            ? "bg-accent-subtle font-medium text-accent"
            : "text-fg-secondary hover:bg-surface-hover hover:text-fg"
        }`}
      >
        <FileText size={13} className="shrink-0 opacity-75" />
        <span className="truncate">{title}</span>
      </Pressable>
    </li>
  );
}
