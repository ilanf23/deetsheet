import type { MouseEvent } from "react";
import {
  Facebook,
  Instagram,
  Link as LinkIcon,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Share2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import XLogo from "@/components/icons/XLogo";

interface ShareMenuProps {
  title: string;
  /** Link to share. Defaults to the page currently open. */
  url?: string;
  ariaLabel: string;
  triggerClassName: string;
  iconClassName?: string;
  /** Repeat the link inside the "Link copied" toast. */
  showUrlInToast?: boolean;
}

const canNativeShare = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

const isAbort = (err: unknown) => (err as DOMException)?.name === "AbortError";

/**
 * The Share button used on post cards and post pages.
 * Mobile: native share sheet. Desktop: menu of share destinations.
 */
const ShareMenu = ({
  title,
  url,
  ariaLabel,
  triggerClassName,
  iconClassName = "h-4 w-4",
  showUrlInToast = false,
}: ShareMenuProps) => {
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const currentUrl = () => url ?? window.location.href;

  const copy = async (successDescription?: string) => {
    const link = currentUrl();
    try {
      await navigator.clipboard.writeText(link);
      toast(
        successDescription
          ? { title: "Link copied", description: successDescription }
          : { title: "Link copied" },
      );
    } catch {
      toast(
        showUrlInToast
          ? { title: "Couldn't copy link", description: link, variant: "destructive" }
          : { title: "Could not copy link", variant: "destructive" },
      );
    }
  };

  const copyLink = () => copy(showUrlInToast ? currentUrl() : undefined);

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url: currentUrl() });
      return true;
    } catch (err) {
      return isAbort(err);
    }
  };

  const handleMobileShare = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (canNativeShare() && (await nativeShare())) return;
    await copyLink();
  };

  const openExternal = (target: string) => {
    window.open(target, "_blank", "noopener,noreferrer");
  };

  const trigger = (onClick: (e: MouseEvent<HTMLButtonElement>) => void) => (
    <button type="button" onClick={onClick} className={triggerClassName} aria-label={ariaLabel}>
      <Share2 className={iconClassName} />
      <span>Share</span>
    </button>
  );

  if (isMobile) return trigger(handleMobileShare);

  const link = currentUrl();
  const encodedUrl = encodeURIComponent(link);
  const encodedTitle = encodeURIComponent(title);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger((e) => e.stopPropagation())}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuItem
          onClick={() => openExternal(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)}
        >
          <Facebook className="mr-2 h-4 w-4" />
          <span>Facebook</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            openExternal(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`)
          }
        >
          <span className="mr-2 flex h-4 w-4 items-center justify-center">
            <XLogo />
          </span>
          <span>X</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => copy("Paste it in your Instagram story or post.")}>
          <Instagram className="mr-2 h-4 w-4" />
          <span>Instagram</span>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`sms:?&body=${encodeURIComponent(`${title} ${link}`)}`}>
            <MessageCircle className="mr-2 h-4 w-4" />
            <span>Text message</span>
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}>
            <Mail className="mr-2 h-4 w-4" />
            <span>Email</span>
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copyLink}>
          <LinkIcon className="mr-2 h-4 w-4" />
          <span>Copy link</span>
        </DropdownMenuItem>
        {canNativeShare() && (
          <DropdownMenuItem onClick={() => void nativeShare()}>
            <MoreHorizontal className="mr-2 h-4 w-4" />
            <span>More options…</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ShareMenu;
