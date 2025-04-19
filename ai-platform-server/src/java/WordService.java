package com.aiplatform.export;

import com.deepoove.poi.XWPFTemplate;
import com.deepoove.poi.config.Configure;
import com.deepoove.poi.data.ParagraphRenderData;
import com.deepoove.poi.data.TextRenderData;
import com.deepoove.poi.data.style.Style;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.util.Map;

public class WordService {
    private static final ObjectMapper objectMapper = new ObjectMapper();

    public static void generateDocument(String templatePath, String jsonData, String outputPath) {
        try {
            // 解析JSON数据
            Map<String, Object> data = objectMapper.readValue(jsonData, Map.class);

            // 配置POI-TL
            Configure config = Configure.builder()
                    .buildGramer("${", "}")
                    .build();

            // 使用模板生成文档
            XWPFTemplate template = XWPFTemplate.compile(templatePath, config)
                    .render(data);

            // 保存文档
            template.writeToFile(outputPath);
            template.close();

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("生成Word文档失败: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        if (args.length != 3) {
            System.out.println("Usage: java WordService <templatePath> <jsonDataPath> <outputPath>");
            System.exit(1);
        }

        String templatePath = args[0];
        String jsonDataPath = args[1];
        String outputPath = args[2];

        try {
            // 读取JSON数据
            String jsonData = new String(new FileInputStream(jsonDataPath).readAllBytes());
            generateDocument(templatePath, jsonData, outputPath);
            System.out.println("文档生成成功：" + outputPath);
        } catch (Exception e) {
            System.err.println("错误：" + e.getMessage());
            System.exit(1);
        }
    }
} 