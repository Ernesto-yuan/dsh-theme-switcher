declare module '@deepseek-ai/dsh-client-ui-primitives/client' {
  import type { ComponentType } from 'react'
  type Icon = ComponentType<{ size?: number; className?: string }>
  export const PermissionIconReadOnlyRegular: Icon
  export const PermissionIconReadOnlyMedium: Icon
  export const PermissionIconWorkspaceWriteRegular: Icon
  export const PermissionIconWorkspaceWriteMedium: Icon
  export const PermissionIconFullAccessRegular: Icon
  export const PermissionIconFullAccessMedium: Icon
  export const PermissionIconAutoReviewRegular: Icon
  export const PermissionIconAutoReviewMedium: Icon
  export const IconChevronDownOutlineRegular: Icon
  export const IconChevronRightOutlineRegular: Icon
  export const IconCheckOutlineRegular: Icon
  export const IconDataOutlineRegular: Icon
  export const ReferenceIconRegular: ComponentType<{ kind: string; size?: number }>
}
