<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-readme-dark.png" />
    <img src="docs/images/logo-readme.png" alt="Clockwise" height="70" />
  </picture>
</p>

<p align="center"><strong>Saiba a hora de bater o ponto e ir embora.</strong></p>

O Clockwise acompanha a sua jornada de trabalho em tempo real. Você registra a entrada, a saída e a volta do almoço e o fim do expediente, e ele mostra quanto você já trabalhou, quantas horas extras fez e a que horas pode sair.

Funciona direto no navegador, sem cadastro e sem login. Seus horários ficam só no seu dispositivo e não são enviados para nenhum servidor.

![Painel do Clockwise durante as horas extras](docs/images/dashboard.png)

## O que o Clockwise mostra

- **Tempo trabalhado ao vivo**, segundo a segundo, sem contar o almoço.
- **Quando você pode sair:** o fim da jornada regular, o horário para bater a sua meta de horas extras e o horário máximo antes de passar do limite.
- **Quanto falta:** horas restantes da jornada e horas extras ainda disponíveis.
- **Uma barra de progresso** com a jornada regular, a faixa de horas extras e um marcador da sua meta.
- **Um histórico** com cada dia trabalhado e o total de horas extras da semana e do mês.

## Como usar

### 1. Ajuste a sua jornada

Abra as configurações pela engrenagem no canto superior direito e informe:

| Configuração | O que é | Padrão |
|---|---|---|
| Jornada diária | Quanto você trabalha por dia | 8h00 |
| Limite de horas extras | O máximo de horas extras por dia | 2h00 |
| Meta de horas extras | Quanto você quer fazer hoje (opcional, até o limite) | 0h00 |
| Aparência | Claro, escuro ou o tema do sistema | Sistema |
| Formato de horário | 24 horas ou 12 horas (AM/PM) | 24 horas |

As mudanças valem para hoje e para os próximos dias. Os dias que já passaram continuam calculados com a jornada da época.

<img src="docs/images/settings.png" alt="Configurações" width="720" />

### 2. Registre os horários ao longo do dia

Em **Time entries** há quatro marcações: entrada (*Clock in*), saída para o almoço (*Lunch out*), volta do almoço (*Lunch in*) e saída (*Clock out*).

- Toque em **Now** para registrar o horário atual. O botão fica desativado quando a marcação ainda não pode ser feita, como a volta do almoço antes da saída.
- Toque no **lápis** para digitar um horário, por exemplo se você esqueceu de marcar na hora.
- Toque no **×** para apagar uma marcação.

Tudo é salvo automaticamente. Você pode fechar a aba e voltar depois: o contador continua certo, porque é calculado a partir dos horários registrados.

Não almoçou? Registre só a entrada e a saída.

### 3. Acompanhe o contador

A cor do indicador mostra em que ponto do dia você está:

| Cor | Significado |
|---|---|
| 🔵 Azul | Jornada regular em andamento |
| 🟢 Verde | Fazendo horas extras |
| 🟡 Amarelo | Faltam 15 minutos ou menos para o limite de horas extras |
| 🔴 Vermelho | Limite atingido ou ultrapassado (mostra o tempo excedente) |
| ⚪ Cinza | No almoço, ainda não começou ou dia encerrado |

Durante o almoço o contador fica pausado. Até você voltar, os horários de saída aparecem como **Provisional**, porque dependem de quanto tempo o almoço vai durar.

![Contador pausado durante o almoço, com previsão provisória](docs/images/lunch-break.png)

Passou do limite? O Clockwise não impede nada: o contador segue rodando e mostra quanto você excedeu.

![Limite de horas extras ultrapassado](docs/images/limit-exceeded.png)

### 4. Consulte o histórico

Na aba **History** ficam todos os dias registrados, mês a mês, com o tempo trabalhado e as horas extras de cada um. No topo estão o total de horas extras do mês e da semana atual.

- Use o **lápis** para corrigir os horários de um dia anterior.
- Use a **lixeira** para excluir um dia.
- Use **Log day** para lançar um dia que você não registrou.

Um dia sem marcação de saída aparece como **Incomplete**. Nesse caso o Clockwise conta só os períodos fechados, sem somar horas até o dia seguinte.

![Histórico do mês](docs/images/history.png)

## No celular e no modo escuro

O Clockwise se adapta à tela do celular e segue o tema claro ou escuro do sistema, ou o que você escolher nas configurações.

<p>
  <img src="docs/images/mobile.png" alt="Clockwise no celular" width="300" />
  &nbsp;
  <img src="docs/images/dashboard-dark.png" alt="Clockwise no modo escuro" width="520" />
</p>

## Seus dados

- **Ficam no seu navegador.** Não há conta, servidor, cookies nem rastreamento.
- **São de um navegador só.** Outro navegador ou outro dispositivo começa vazio.
- **Limpar os dados de navegação apaga os registros.** Para não perder nada, use **Export JSON** nas configurações de vez em quando.
- **Para trocar de computador**, exporte o backup em um e use **Import JSON** no outro. A importação confere o arquivo antes de substituir os dados atuais.
- **Clear all data** apaga tudo deste navegador, depois de pedir confirmação.

## Perguntas frequentes

**Esqueci de marcar a entrada. E agora?**
Toque no lápis ao lado de *Clock in* e digite o horário em que você chegou. Os cálculos se ajustam na hora.

**Posso registrar um horário no futuro?**
Não. As marcações precisam estar em ordem (entrada, saída para o almoço, volta, saída) e não podem passar do horário atual.

**E se eu trabalhar depois da meia-noite?**
Por enquanto cada jornada precisa começar e terminar no mesmo dia.

**Mudei a jornada nas configurações. O histórico muda?**
Não. Cada dia guarda a jornada que valia quando foi registrado.

---

## Para desenvolvedores

Feito com React, TypeScript, Vite, Tailwind CSS, shadcn/ui, date-fns e Vitest.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # testes unitários e de fumaça
npm run typecheck
npm run build        # gera dist/
npm start            # serve dist/ na porta $PORT (padrão 3000)
npm run screenshots  # regenera as imagens deste README (rode npm run build antes)
```

As regras de negócio ficam em `src/features/*/domain`, como funções puras sem dependência de React. Os dados são guardados no `localStorage` na chave `clockwise:state:v1`, com versão de schema e migrações em `src/infrastructure/storage`.

As imagens deste README são geradas pelo Playwright (`scripts/screenshots.mjs`) com dados de exemplo e o relógio fixo em 14/12/2026, então cada execução produz as mesmas imagens. Os arquivos originais do logo e do ícone estão em `brand/`.

O deploy é no Railway: `railway.json` faz o build e serve a pasta `dist/` na porta que o Railway fornece.
