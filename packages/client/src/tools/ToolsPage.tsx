import type { ReactElement } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import type { ToolsTab } from './toolsTab'
import { resolveToolsTab } from './toolsTab'
import { BiRelationTool } from './biRelation/BiRelationTool'
import { OrderingTool } from './ordering/OrderingTool'
import { I18nMappingTool } from './i18n/I18nMappingTool'
import { JapaneseMappingTool } from './jp/JapaneseMappingTool'
import type { Choice } from '../explore/ChoiceGroup/ChoiceGroup'
import { ChoiceGroup } from '../explore/ChoiceGroup/ChoiceGroup'

const routeApi = getRouteApi('/tools')

const TabChoices: Choice<ToolsTab>[] = [
  { label: '순서화', value: 'order' },
  { label: '다국어 매핑', value: 'i18n' },
  { label: '일본어', value: 'jp' },
  { label: '쌍방관계', value: 'bi-relation' },
]

export function ToolsPage(): ReactElement {
  const { tab } = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const selectedTab = resolveToolsTab(tab)

  function selectTab(value: ToolsTab): void {
    navigate({
      search: (previous) => ({
        ...previous,
        tab: value === 'order' ? undefined : value,
        q: undefined,
      }),
    })
  }

  return (
    <article>
      <h2>도구</h2>
      <ChoiceGroup choices={TabChoices} selected={selectedTab} onSelect={selectTab} />
      {renderTool(selectedTab)}
    </article>
  )
}

function renderTool(tab: ToolsTab): ReactElement {
  if (tab === 'bi-relation') {
    return <BiRelationTool />
  }
  if (tab === 'jp') {
    return <JapaneseMappingTool />
  }
  if (tab === 'i18n') {
    return <I18nMappingTool />
  }
  return <OrderingTool />
}
