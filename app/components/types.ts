export type NavigationItem = {
    name: string
    href: string
    current: boolean
}

export interface ImagePreviewProps {
    src: string;
    onClose: () => void;
}

export type ErrorNotificationProps = {
    message: string | null;
}
