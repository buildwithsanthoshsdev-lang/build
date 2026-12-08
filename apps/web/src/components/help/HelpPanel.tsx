import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Code2, FileText } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ARTICLE_GROUPS,
  ARTICLE_IDS,
  type ArticleId,
  type Articles,
  articleFor,
  articleNeighbors,
  loadArticles,
  plainArticleText,
} from "../../help/articles";
import { currentLanguage, t } from "../../lib/i18n";
import { globalPaths } from "../../lib/routes";
import { matches } from "../ListControls";
import { Markdown } from "../Markdown";
import { Drawer, Pressable, SearchField, Spinner } from "../ui";
import { setHelpState, useHelpState } from "./help-store";

/**
 * Help beside the page: the article for where you are opens first, every
 * other article is a search away, and the page stays usable while you read.
 * Only the reader's language is loaded, and only once help is opened.
 */
export function HelpPanel() {
  const { open, article, opened } = useHelpState();
  const { pathname } = useLocation();
  const here = articleFor(pathname);
  const [articles, setArticles] = useState<Articles | null>(null);
  const [failed, setFailed] = useState(false);
  const [viewing, setViewing] = useState<ArticleId | null>(null);
  const [query, setQuery] = useState("");
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || articles) return;
    loadArticles(currentLanguage())
      .then(setArticles)
      .catch(() => setFailed(true));
  }, [open, articles]);

  // Each opening starts on the asked-for article, or this page's. Moving to
  // another page while it is open leaves the article being read alone.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only an opening picks the article
  useEffect(() => {
    if (!open) return;
    setViewing(article ?? here);
    setQuery("");
  }, [open, article, opened]);

  // A new article starts at its top.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the article changes
  useEffect(() => {
    body.current?.closest(".overflow-y-auto")?.scrollTo({ top: 0 });
  }, [viewing]);

  const searching = query.trim() !== "";
  const results = useMemo(() => {
    if (!articles) return [];
    const ordered: ArticleId[] = [here, ...ARTICLE_IDS.filter((id) => id !== here)];
    return ordered.filter((id) =>
      matches(query, articles[id].title, plainArticleText(articles[id].body)),
    );
  }, [articles, query, here]);

  const showList = searching || viewing === null;
  const neighbors = viewing ? articleNeighbors(viewing) : { prev: null, next: null };

  return (
    <Drawer
      modal={false}
      open={open}
      onOpenChange={(next) => setHelpState({ open: next, article: null })}
      title={t("Help")}
      description={t("Read beside your work. Search finds any article.")}
    >
      <div ref={body} className="flex flex-col gap-4 px-5 py-4">
        <SearchField
          value={query}
          onValueChange={setQuery}
          placeholder={t("Search help")}
          aria-label={t("Search help")}
        />

        {!articles && !failed && (
          <p className="flex items-center gap-2 text-xs text-fg-muted">
            <Spinner /> {t("Loading help…")}
          </p>
        )}
        {failed && (
          <p role="alert" className="text-xs text-danger">
            {t("Help could not be loaded. Check your connection and open it again.")}
          </p>
        )}

        {articles && showList && (
          <nav aria-label={t("Help articles")} className="flex flex-col gap-4">
            {results.length === 0 ? (
              <p className="text-sm text-fg-secondary">
                {t("No article mentions that. Try fewer words, or the full guide below.")}
              </p>
            ) : searching ? (
              <ul className="grid gap-1.5">
                {results.map((id) => (
                  <ArticleListItem
                    key={id}
                    article={articles[id]}
                    isCurrentPage={id === here}
                    onOpen={() => {
                      setViewing(id);
                      setQuery("");
                    }}
                  />
                ))}
              </ul>
            ) : (
              ARTICLE_GROUPS.map((group) => (
                <section key={group.label}>
                  <p className="mb-1.5 px-1 text-2xs font-medium tracking-[0.06em] text-fg-muted uppercase">
                    {t(group.label)}
                  </p>
                  <ul className="grid gap-1.5">
                    {group.ids.map((id) => (
                      <ArticleListItem
                        key={id}
                        article={articles[id]}
                        isCurrentPage={id === here}
                        onOpen={() => {
                          setViewing(id);
                          setQuery("");
                        }}
                      />
                    ))}
                  </ul>
                </section>
              ))
            )}
          </nav>
        )}

        {articles && !showList && viewing && (
          <article aria-labelledby="help-article-title" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Pressable
                onClick={() => setViewing(null)}
                className="-ml-1 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-fg-secondary hover:bg-surface-hover hover:text-fg"
              >
                <ArrowLeft size={12} /> {t("All articles")}
              </Pressable>
              <span className="text-2xs font-mono text-fg-muted">
                {ARTICLE_IDS.indexOf(viewing) + 1} / {ARTICLE_IDS.length}
              </span>
            </div>

            <div className="rounded-xl border border-border-default bg-surface p-4">
              <h3 id="help-article-title" className="text-base font-semibold text-fg">
                {articles[viewing].title}
              </h3>
              <div className="mt-2.5 text-sm">
                <Markdown>{articles[viewing].body}</Markdown>
              </div>
            </div>

            {(neighbors.prev || neighbors.next) && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                {neighbors.prev ? (
                  <Pressable
                    onClick={() => setViewing(neighbors.prev)}
                    className="flex items-center gap-1.5 rounded-lg border border-border-default bg-surface-subtle px-2.5 py-2 text-left text-xs text-fg-secondary transition-colors hover:border-border-strong hover:text-fg"
                  >
                    <ArrowLeft size={12} className="shrink-0" />
                    <span className="truncate">{articles[neighbors.prev].title}</span>
                  </Pressable>
                ) : (
                  <span />
                )}
                {neighbors.next && (
                  <Pressable
                    onClick={() => setViewing(neighbors.next)}
                    className="flex items-center justify-end gap-1.5 rounded-lg border border-border-default bg-surface-subtle px-2.5 py-2 text-right text-xs text-fg-secondary transition-colors hover:border-border-strong hover:text-fg"
                  >
                    <span className="truncate">{articles[neighbors.next].title}</span>
                    <ArrowRight size={12} className="shrink-0" />
                  </Pressable>
                )}
              </div>
            )}
          </article>
        )}

        <div className="mt-2 grid gap-1 border-t border-border-default pt-3 text-sm">
          <Link
            to={globalPaths.docs}
            onClick={() => setHelpState({ open: false, article: null })}
            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-fg-secondary hover:bg-surface-hover hover:text-fg"
          >
            <BookOpen size={14} /> {t("The beginner’s guide, start to finish")}
          </Link>
          <Link
            to={globalPaths.apiDocs}
            onClick={() => setHelpState({ open: false, article: null })}
            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-fg-secondary hover:bg-surface-hover hover:text-fg"
          >
            <Code2 size={14} /> {t("Public API")}
          </Link>
        </div>
      </div>
    </Drawer>
  );
}

function ArticleListItem({
  article,
  isCurrentPage,
  onOpen,
}: {
  article: Articles[ArticleId];
  isCurrentPage: boolean;
  onOpen: () => void;
}) {
  return (
    <li>
      <Pressable
        onClick={onOpen}
        className="flex w-full items-start gap-2.5 rounded-lg border border-border-default bg-surface px-3 py-2.5 text-left transition-colors hover:border-border-strong hover:bg-surface-subtle"
      >
        <FileText size={14} className="mt-0.5 shrink-0 text-fg-muted" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm font-medium text-fg">
            {article.title}
            {isCurrentPage && (
              <span className="rounded-sm bg-accent-subtle px-1.5 text-2xs font-normal text-accent">
                {t("This page")}
              </span>
            )}
          </span>
          <span className="mt-0.5 line-clamp-2 text-xs text-fg-secondary">
            {plainArticleText(article.body)}
          </span>
        </span>
        <ChevronRight size={14} className="mt-0.5 shrink-0 text-fg-muted" />
      </Pressable>
    </li>
  );
}
